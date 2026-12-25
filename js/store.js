import { generateId, showToast, debounce } from './utils.js';

const STORAGE_KEY = 'command-centre-data';
const DRIVE_FILE_NAME = 'command-centre-data.json';

class Store {
  constructor() {
    this.listeners = {};
    this.data = this._defaultData();
    this.driveFileId = null;
    this.lastSync = Promise.resolve();
    this.syncDebounced = debounce(() => this.syncFromDrive(), 4000);
  }

  _defaultData() {
    return {
      todos: [],
      goals: [],
      notes: [],
      files: [],
      deleted: {}, // id → when; without it, sync would bring deleted items back
      activeTimer: null, // { todoId, startTime }
      settings: { theme: 'dark', clientId: '' }
    };
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        this.data = this._fixDates({ ...this._defaultData(), ...saved });
      }
    } catch (e) {
      console.warn('Could not load local data', e);
    }
  }

  // Due dates used to be saved as midnight UTC, which is the day before in the Americas.
  _fixDates(data) {
    const fix = (item, key) => {
      const d = new Date(item[key]);
      if (item[key] && item[key] % 86400000 === 0) item[key] = new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()).getTime();
    };
    (data.todos || []).forEach(t => fix(t, 'dueDate'));
    (data.goals || []).forEach(g => fix(g, 'targetDate'));
    return data;
  }

  _saveLocal() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      this.emit('change', this.data);
    } catch (e) {
      console.warn('Could not save data', e);
    }
  }

  save() {
    this._saveLocal();
    if (window._driveAuth?.isConnected()) this.syncDebounced();
    else window._driveAuth?.warnExpired();
  }

  _remove(key, id) {
    this.data[key] = this.data[key].filter(item => item.id !== id);
    this.data.deleted[id] = Date.now();
    this.save();
  }

  on(event, cb) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(cb);
    return () => { this.listeners[event] = this.listeners[event].filter(l => l !== cb); };
  }

  emit(event, data) {
    (this.listeners[event] || []).forEach(cb => cb(data));
  }

  // ─── Todos ────────────────────────────────────────────────────────────────
  addTodo(fields) {
    const todo = {
      id: generateId(),
      title: fields.title || 'Untitled Task',
      description: fields.description || '',
      priority: fields.priority || 'medium',
      tags: fields.tags || [],
      dueDate: fields.dueDate || null,
      completed: false,
      createdAt: Date.now(),
      completedAt: null,
      timerSessions: [],
      totalTime: 0
    };
    this.data.todos.unshift(todo);
    this.save();
    return todo;
  }

  updateTodo(id, fields) {
    const idx = this.data.todos.findIndex(t => t.id === id);
    if (idx === -1) return;
    this.data.todos[idx] = { ...this.data.todos[idx], ...fields, updatedAt: Date.now() };
    this.save();
    return this.data.todos[idx];
  }

  toggleTodo(id) {
    const todo = this.data.todos.find(t => t.id === id);
    if (!todo) return;
    if (this.data.activeTimer?.todoId === id) this.stopTimer(id);
    todo.completed = !todo.completed;
    todo.completedAt = todo.completed ? Date.now() : null;
    todo.updatedAt = Date.now();
    this.save();
  }

  deleteTodo(id) {
    if (this.data.activeTimer?.todoId === id) this.stopTimer(id);
    this._remove('todos', id);
  }

  // ─── Timer ────────────────────────────────────────────────────────────────
  startTimer(todoId) {
    if (this.data.activeTimer) this.stopTimer(this.data.activeTimer.todoId);
    this.data.activeTimer = { todoId, startTime: Date.now() };
    this.save();
    this.emit('timerChange', this.data.activeTimer);
  }

  stopTimer(todoId) {
    const timer = this.data.activeTimer;
    if (!timer || timer.todoId !== todoId) return;
    const duration = Date.now() - timer.startTime;
    const todo = this.data.todos.find(t => t.id === todoId);
    if (todo) {
      todo.timerSessions.push({ start: timer.startTime, end: Date.now(), duration });
      todo.totalTime = (todo.totalTime || 0) + duration;
      todo.updatedAt = Date.now();
    }
    this.data.activeTimer = null;
    this.save();
    this.emit('timerChange', null);
  }

  getTimerElapsed() {
    if (!this.data.activeTimer) return 0;
    return Date.now() - this.data.activeTimer.startTime;
  }

  // ─── Goals ────────────────────────────────────────────────────────────────
  addGoal(fields) {
    const goal = {
      id: generateId(),
      title: fields.title || 'Untitled Goal',
      description: fields.description || '',
      category: fields.category || 'personal',
      targetDate: fields.targetDate || null,
      progress: 0,
      milestones: (fields.milestones || []).map(m => ({ id: generateId(), title: m, completed: false })),
      linkedTaskIds: [],
      createdAt: Date.now()
    };
    this.data.goals.unshift(goal);
    this.save();
    return goal;
  }

  updateGoal(id, fields) {
    const idx = this.data.goals.findIndex(g => g.id === id);
    if (idx === -1) return;
    this.data.goals[idx] = { ...this.data.goals[idx], ...fields, updatedAt: Date.now() };
    this._recalcGoalProgress(id);
    this.save();
    return this.data.goals[idx];
  }

  toggleMilestone(goalId, milestoneId) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal) return;
    const ms = goal.milestones.find(m => m.id === milestoneId);
    if (ms) ms.completed = !ms.completed;
    goal.updatedAt = Date.now();
    this._recalcGoalProgress(goalId);
    this.save();
  }

  _recalcGoalProgress(goalId) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal || !goal.milestones.length) return;
    const done = goal.milestones.filter(m => m.completed).length;
    goal.progress = Math.round((done / goal.milestones.length) * 100);
  }

  linkTaskToGoal(goalId, todoId) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal) return;
    if (!goal.linkedTaskIds) goal.linkedTaskIds = [];
    if (!goal.linkedTaskIds.includes(todoId)) goal.linkedTaskIds.push(todoId);
    goal.updatedAt = Date.now();
    this.save();
  }

  unlinkTaskFromGoal(goalId, todoId) {
    const goal = this.data.goals.find(g => g.id === goalId);
    if (!goal) return;
    goal.linkedTaskIds = (goal.linkedTaskIds || []).filter(id => id !== todoId);
    goal.updatedAt = Date.now();
    this.save();
  }

  deleteGoal(id) {
    this._remove('goals', id);
  }

  // ─── Notes ────────────────────────────────────────────────────────────────
  addNote(fields) {
    const note = {
      id: generateId(),
      title: fields.title || 'Untitled Note',
      content: fields.content || '',
      tags: fields.tags || [],
      pinned: false,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    this.data.notes.unshift(note);
    this.save();
    return note;
  }

  updateNote(id, fields) {
    const idx = this.data.notes.findIndex(n => n.id === id);
    if (idx === -1) return;
    this.data.notes[idx] = { ...this.data.notes[idx], ...fields, updatedAt: Date.now() };
    this.save();
    return this.data.notes[idx];
  }

  deleteNote(id) {
    this._remove('notes', id);
  }

  togglePinNote(id) {
    const note = this.data.notes.find(n => n.id === id);
    if (note) { note.pinned = !note.pinned; note.pinnedAt = Date.now(); this.save(); }
  }

  // ─── Files ────────────────────────────────────────────────────────────────
  addFile(fileRecord) {
    this.data.files.unshift({ id: generateId(), uploadedAt: Date.now(), ...fileRecord });
    this.save();
  }

  deleteFile(id) {
    this._remove('files', id);
  }

  // ─── Settings ─────────────────────────────────────────────────────────────
  setSetting(key, value) {
    this.data.settings[key] = value;
    // The Client ID stays on this device, so it doesn't make these settings the newer ones
    if (key !== 'clientId') this.data.settingsUpdatedAt = Date.now();
    this.save();
  }

  // ─── Google Drive Sync ────────────────────────────────────────────────────
  // Every call to Drive goes through here, so an error is never taken for data
  async _drive(path, options = {}) {
    const auth = window._driveAuth;
    if (!auth?.isConnected()) throw new Error('Not connected to Drive');
    const res = await fetch(`https://www.googleapis.com/${path}`, {
      ...options, headers: { Authorization: `Bearer ${auth.getToken()}` }
    });
    if (res.status === 401) auth.expire();
    if (!res.ok) throw Object.assign(new Error(`Drive answered ${res.status}`), { status: res.status });
    return res;
  }

  _driveUpload(id, metadata, file, fields) {
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
    form.append('file', file);
    return this._drive(`upload/drive/v3/files${id ? '/' + id : ''}?uploadType=multipart&fields=${fields}`,
      { method: id ? 'PATCH' : 'POST', body: form });
  }

  // Download, merge, upload. One at a time; resolves to true when Drive and this device agree.
  syncFromDrive() {
    this.lastSync = this.lastSync.then(() => this._sync());
    return this.lastSync;
  }

  async _sync() {
    if (!window._driveAuth?.isConnected()) return false;
    try {
      if (!this.driveFileId) {
        const search = await this._drive(`drive/v3/files?q=name='${DRIVE_FILE_NAME}' and trashed=false&spaces=drive&orderBy=modifiedTime desc&fields=files(id,name,modifiedTime)`);
        this.driveFileId = (await search.json()).files[0]?.id || null;
      }
      let remote = null;
      if (this.driveFileId) {
        remote = await (await this._drive(`drive/v3/files/${this.driveFileId}?alt=media`)).json();
        const before = JSON.stringify(this.data);
        this._mergeData(remote);
        if (JSON.stringify(this.data) !== before) {
          this._saveLocal();
          this.emit('syncComplete', 'loaded');
        }
      }
      // shortcut: two devices uploading in the same second can overwrite each other in Drive. Each keeps
      // its own changes and sends them again at its next sync; needs a server to do better.
      const body = JSON.stringify(this.data);
      if (JSON.stringify(remote) !== body) {
        const res = await this._driveUpload(this.driveFileId, { name: DRIVE_FILE_NAME, mimeType: 'application/json' },
          new Blob([body], { type: 'application/json' }), 'id');
        this.driveFileId = (await res.json()).id;
      }
      return true;
    } catch (e) {
      console.warn('Drive sync error:', e);
      this.driveFileId = null; // look it up again: it may have been deleted
      if (window._driveAuth.isConnected()) showToast('Drive sync failed. Your changes are saved on this device.', 'error');
      return false;
    }
  }

  // Per item, the copy changed last wins, and a deletion counts as a change
  _mergeData(remote) {
    const changedAt = i => Math.max(i.updatedAt || 0, i.pinnedAt || 0, i.createdAt || 0);
    this._fixDates(remote);
    const deleted = { ...remote.deleted };
    for (const [id, at] of Object.entries(this.data.deleted)) deleted[id] = Math.max(at, deleted[id] || 0);
    this.data.deleted = deleted;

    ['todos', 'goals', 'notes', 'files'].forEach(key => {
      const merged = new Map(this.data[key].map(i => [i.id, i]));
      for (const r of remote[key] || []) {
        const l = merged.get(r.id);
        if (!l || changedAt(r) > changedAt(l)) merged.set(r.id, r);
      }
      this.data[key] = [...merged.values()]
        .filter(i => !(deleted[i.id] >= changedAt(i)))
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    });

    if (remote.settings && (remote.settingsUpdatedAt || 0) >= (this.data.settingsUpdatedAt || 0)) {
      this.data.settings = { ...this.data.settings, ...remote.settings, clientId: this.data.settings.clientId };
      if (remote.settingsUpdatedAt) this.data.settingsUpdatedAt = remote.settingsUpdatedAt;
    }
  }

  async uploadFileToDrive(file) {
    const res = await this._driveUpload(null, { name: file.name }, file, 'id,name,size,mimeType,webViewLink');
    return res.json();
  }

  async deleteFileFromDrive(driveFileId) {
    try {
      await this._drive(`drive/v3/files/${driveFileId}`, { method: 'DELETE' });
    } catch (e) {
      if (e.status !== 404) throw e; // 404: already gone
    }
  }
}

export const store = new Store();

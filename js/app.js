import { store } from './store.js';
import { driveAuth } from './auth.js';
import { showToast, formatDuration, escapeHtml, dismissModal } from './utils.js';

import { renderDashboard, mountDashboard, unmountDashboard } from './views/dashboard.js';
import { renderTodos, mountTodos, unmountTodos } from './views/todos.js';
import { renderGoals, mountGoals, unmountGoals } from './views/goals.js';
import { renderNotes, mountNotes } from './views/notes.js';
import { renderStats, mountStats, unmountStats } from './views/stats.js';
import { renderStorage, mountStorage } from './views/storage.js';

const VIEWS = {
  dashboard: { label: 'Dashboard', render: renderDashboard, mount: mountDashboard, unmount: unmountDashboard },
  todos:     { label: 'To-Do List', render: renderTodos,     mount: mountTodos,     unmount: unmountTodos },
  goals:     { label: 'Goals',      render: renderGoals,     mount: mountGoals,     unmount: unmountGoals },
  notes:     { label: 'Notes',      render: renderNotes,     mount: mountNotes },
  stats:     { label: 'Stats Board', render: renderStats,    mount: mountStats,     unmount: unmountStats },
  storage:   { label: 'Storage',    render: renderStorage,   mount: mountStorage }
};

let currentView = 'dashboard';
let timerWidgetInterval = null;

class App {
  constructor() {
    window._app = this;
    window._store = store;
    window.dismissModal = dismissModal; // for the Cancel and X buttons in the views
  }

  init() {
    store.load();
    this._applySettings();
    this._setupNav();
    this._setupModal();
    this._setupSyncBtn();
    this._setupStyleSelector();
    this._setupModeToggle();

    const hash = window.location.hash.slice(1);
    if (VIEWS[hash]) currentView = hash;

    driveAuth.init();

    store.on('timerChange', () => this._updateTimerWidget());
    store.on('syncComplete', () => {
      this._applySettings();
      this.render();
    });

    // Another tab saved: show its data, so this tab doesn't write the old data back
    window.addEventListener('storage', e => {
      if (e.key !== 'command-centre-data' || !e.newValue) return;
      store.load();
      this._applySettings();
      this.render();
    });

    this.render();
    if (driveAuth.isConnected()) store.syncFromDrive();
  }

  navigate(view) {
    if (!VIEWS[view]) return;
    document.getElementById('sidebar')?.classList.remove('open');
    const prev = VIEWS[currentView];
    if (prev?.unmount) prev.unmount();
    currentView = view;
    window.location.hash = view;
    this.render();
  }

  render() {
    const view = VIEWS[currentView];
    if (!view) return;

    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.view === currentView);
      el.setAttribute('aria-current', el.dataset.view === currentView ? 'page' : 'false');
    });

    const titleEl = document.querySelector('.page-title');
    if (titleEl) titleEl.textContent = view.label;

    const container = document.getElementById('view-container');
    if (!container) return;

    const rerender = () => {
      const focused = container.contains(document.activeElement) ? document.activeElement : null;
      container.innerHTML = view.render();
      if (view.mount) view.mount(rerender);
      if (typeof lucide !== 'undefined') lucide.createIcons();
      this._updateTimerWidget();

      // Drawing the page again must not take the focus from the search box or a checkbox
      const again = focused?.id && document.getElementById(focused.id);
      if (again) {
        again.focus({ preventScroll: true });
        if (again.type === 'text') again.setSelectionRange(focused.selectionStart, focused.selectionEnd);
      }
    };
    rerender();
  }

  _applySettings() {
    this._applyStyle(store.data.settings.style);
    this._applyMode(store.data.settings.mode);
  }

  _setupNav() {
    document.querySelectorAll('.nav-item').forEach(item => {
      item.addEventListener('click', () => this.navigate(item.dataset.view));
    });

    const hamburger = document.getElementById('hamburger-btn');
    const sidebar = document.getElementById('sidebar');
    if (hamburger && sidebar) {
      hamburger.addEventListener('click', () => sidebar.classList.toggle('open'));
      document.getElementById('view-container')?.addEventListener('click', () => {
        if (window.innerWidth <= 768) sidebar.classList.remove('open');
      });
    }

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.slice(1);
      if (VIEWS[hash] && hash !== currentView) this.navigate(hash);
    });
  }

  _setupModal() {
    const overlay = document.getElementById('modal-overlay');
    // Selecting text can end outside the window; only a press that also started outside closes it
    let pressedOutside = false;
    overlay.addEventListener('mousedown', e => { pressedOutside = e.target === overlay; });
    overlay.addEventListener('click', e => {
      if (e.target === overlay && pressedOutside) dismissModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) dismissModal();
    });
  }

  _setupSyncBtn() {
    const btn = document.getElementById('sync-btn');
    if (!btn) return;
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      if (await store.syncFromDrive()) showToast('Synced with Google Drive', 'success');
      btn.disabled = false;
    });
  }

  _applyStyle(style) {
    const active = style || 'ai';
    document.documentElement.setAttribute('data-theme', active);
    document.querySelectorAll('.style-btn').forEach(btn => {
      const isActive = btn.dataset.style === active;
      const color = btn.dataset.color || '#fff';
      btn.classList.toggle('active', isActive);
      if (isActive) {
        btn.style.borderColor = color;
        btn.style.color = color;
        btn.style.background = color + '22';
      } else {
        btn.style.borderColor = '';
        btn.style.color = '';
        btn.style.background = '';
      }
    });
  }

  _setupStyleSelector() {
    document.querySelectorAll('.style-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const style = btn.dataset.style;
        store.setSetting('style', style);
        this._applyStyle(style);
      });
    });
  }

  _setupModeToggle() {
    const btn = document.getElementById('mode-toggle-btn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const next = (store.data.settings.mode || 'dark') === 'dark' ? 'light' : 'dark';
      store.setSetting('mode', next);
      this._applyMode(next);
    });
  }

  _applyMode(mode) {
    const m = mode || 'dark';
    document.documentElement.setAttribute('data-mode', m);
    const icon = document.getElementById('mode-toggle-icon');
    const btn  = document.getElementById('mode-toggle-btn');
    if (icon) {
      icon.setAttribute('data-lucide', m === 'dark' ? 'sun' : 'moon');
      if (typeof lucide !== 'undefined') lucide.createIcons();
    }
    if (btn) btn.title = m === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  }

  _updateTimerWidget() {
    const widget = document.getElementById('active-timer-widget');
    if (!widget) return;

    const { activeTimer, todos } = store.data;

    if (!activeTimer) {
      widget.style.display = 'none';
      if (timerWidgetInterval) { clearInterval(timerWidgetInterval); timerWidgetInterval = null; }
      return;
    }

    const todo = todos.find(t => t.id === activeTimer.todoId);
    widget.style.display = 'flex';
    widget.innerHTML = `
      <i data-lucide="timer" style="width:16px;height:16px;color:var(--cyan);flex-shrink:0"></i>
      <span class="timer-task-name">${todo ? escapeHtml(todo.title.slice(0, 30)) + (todo.title.length > 30 ? '…' : '') : 'Task'}</span>
      <span class="timer-display" id="widget-timer-display">${formatDuration(Date.now() - activeTimer.startTime)}</span>
      <button class="btn-icon timer-stop-btn" id="widget-stop-btn" title="Stop timer">
        <i data-lucide="square" style="width:14px;height:14px"></i>
      </button>
    `;
    if (typeof lucide !== 'undefined') lucide.createIcons();

    document.getElementById('widget-stop-btn')?.addEventListener('click', () => {
      store.stopTimer(activeTimer.todoId);
      this.render();
    });

    if (timerWidgetInterval) clearInterval(timerWidgetInterval);
    timerWidgetInterval = setInterval(() => {
      const display = document.getElementById('widget-timer-display');
      if (display && store.data.activeTimer) {
        display.textContent = formatDuration(Date.now() - store.data.activeTimer.startTime);
      } else {
        clearInterval(timerWidgetInterval);
        timerWidgetInterval = null;
      }
    }, 1000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});

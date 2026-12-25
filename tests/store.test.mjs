process.env.TZ = 'America/Asuncion';
import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../js/store.js';
import { escapeHtml, parseDateInput, toDateInput } from '../js/utils.js';

// One pretend Google Drive, and as many devices as a test needs
let drive, now;
Date.now = () => ++now;
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.document = { createElement: () => ({ remove() {} }), getElementById: () => ({ appendChild() {} }) };
globalThis.window = { _driveAuth: { isConnected: () => true, getToken: () => 't', expire() {}, warnExpired() {} } };
globalThis.fetch = async (url, { method = 'GET', body } = {}) => {
  if (drive.fail) return new Response('{"error":{}}', { status: drive.fail });
  const id = url.match(/files\/(\w+)/)?.[1];
  if (method === 'GET' && !id) return Response.json({ files: Object.keys(drive.files).map(id => ({ id })) });
  if (method === 'GET') return Response.json(JSON.parse(drive.files[id]));
  const saved = id || `f${Object.keys(drive.files).length + 1}`;
  drive.files[saved] = await body.get('file').text();
  return Response.json({ id: saved });
};
const device = () => { const d = new store.constructor(); d.syncDebounced = () => {}; return d; };
const inDrive = () => JSON.parse(drive.files.f1);
test.beforeEach(() => { drive = { files: {}, fail: 0 }; now = 1e12; });

async function pair() {
  const a = device(), b = device();
  a.addTodo({ title: 'essay' });
  a.addNote({ title: 'old note' });
  a.addGoal({ title: 'goal', milestones: ['one'] });
  assert.ok(await a.syncFromDrive() && await b.syncFromDrive());
  return [a, b];
}

test('changes made on one device reach the other', async () => {
  const [a, b] = await pair();
  a.toggleTodo(a.data.todos[0].id);
  a.togglePinNote(a.data.notes[0].id);
  a.toggleMilestone(a.data.goals[0].id, a.data.goals[0].milestones[0].id);
  a.setSetting('mode', 'light');
  await a.syncFromDrive(); await b.syncFromDrive();
  assert.equal(b.data.todos[0].completed, true);
  assert.equal(b.data.notes[0].pinned, true);
  assert.equal(b.data.goals[0].progress, 100);
  assert.equal(b.data.settings.mode, 'light');
});

test('a deleted item stays deleted, unless it was edited later', async () => {
  const [a, b] = await pair();
  a.deleteNote(a.data.notes[0].id);
  a.deleteTodo(a.data.todos[0].id);
  b.updateTodo(b.data.todos[0].id, { title: 'edited after' });
  for (const d of [a, b, a]) await d.syncFromDrive();
  for (const d of [a, b]) {
    assert.equal(d.data.notes.length, 0);
    assert.deepEqual(d.data.todos.map(t => t.title), ['edited after']);
  }
});

test('saving merges with what the other device saved', async () => {
  const [a, b] = await pair();
  b.addNote({ title: 'only on B' });
  await b.syncFromDrive();
  a.setSetting('mode', 'light');
  await a.syncFromDrive();
  assert.ok(inDrive().notes.some(n => n.title === 'only on B'));
});

test('an error from Drive never replaces the saved file or makes a second one', async () => {
  await pair();
  const before = drive.files.f1, fresh = device();
  drive.fail = 503;
  assert.equal(await fresh.syncFromDrive(), false);
  assert.equal(drive.files.f1, before);
  drive.fail = 0;
  fresh.addNote({ title: 'new' });
  await fresh.syncFromDrive();
  assert.deepEqual(Object.keys(drive.files), ['f1']);
  assert.equal(inDrive().notes.length, 2);
});

test('a new device takes the settings from Drive and keeps its own Client ID', async () => {
  const [a] = await pair();
  a.setSetting('mode', 'light');
  await a.syncFromDrive();
  const fresh = device();
  fresh.setSetting('clientId', 'mine');
  await fresh.syncFromDrive();
  assert.equal(fresh.data.settings.mode, 'light');
  assert.equal(fresh.data.settings.clientId, 'mine');
});

test('a date stays the same day', () => {
  const ts = parseDateInput('2026-12-25');
  assert.equal(new Date(ts).getDate(), 25);
  assert.equal(toDateInput(ts), '2026-12-25');
  assert.equal(parseDateInput(''), null);
  const data = store._fixDates({ todos: [{ dueDate: Date.parse('2026-12-25') }, { dueDate: ts }, { dueDate: null }] });
  assert.deepEqual(data.todos.map(t => t.dueDate), [ts, ts, null]);
});

test('escapeHtml is safe inside an attribute', () => {
  assert.equal(escapeHtml(`"><img src=x onerror='1'>&`), '&quot;&gt;&lt;img src=x onerror=&#39;1&#39;&gt;&amp;');
  assert.equal(escapeHtml(null), '');
});

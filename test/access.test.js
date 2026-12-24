import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('manager cannot see or add notes to another team\'s leads', async (ctx) => {
  const t = await startTestServer();
  ctx.after(() => t.close());
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const insert = t.db.prepare('INSERT INTO leads (id, name, email, message, team) VALUES (?, ?, ?, ?, ?)');
  insert.run(1, 'Sales lead', 's@mail.example', 'Hi', 'sales');
  insert.run(2, 'Accounts lead', 'a@mail.example', 'Hi', 'accounts');

  const list = await t.request('/api/leads', { userId: 2 });
  assert.deepEqual(list.body.map((l) => l.id), [1]);

  const detail = await t.request('/api/leads/2', { userId: 2 });
  assert.equal(detail.status, 404);

  const note = await t.request('/api/leads/2/notes', { method: 'POST', userId: 2, body: { text: 'Hello' } });
  assert.equal(note.status, 404);
});
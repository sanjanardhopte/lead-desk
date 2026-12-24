import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('leads list uses the same number of queries however many leads there are', async (ctx) => {
  const t = await startTestServer();
  ctx.after(() => t.close());
  addUser(t.db, { id: 1, role: 'admin', team: 'sales' });
  for (let id = 1; id <= 20; id++) {
    t.db.prepare("INSERT INTO leads (id, name, email, message, owner_id) VALUES (?, 'A', 'a@mail.example', 'Hi', 1)").run(id);
  }
  t.db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called')");

  const prepare = ctx.mock.method(t.db, 'prepare');
  const res = await t.request('/api/leads', { userId: 1 });

  const lead = res.body.find((l) => l.id === 1);
  assert.equal(lead.owner_name, 'User 1');
  assert.equal(lead.notes_count, 1);
  assert.ok(prepare.mock.callCount() <= 2, `ran ${prepare.mock.callCount()} queries`);
});
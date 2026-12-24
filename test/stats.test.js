import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('leads today is counted from the database, using the IST day', async (ctx) => {
  const clock = () => new Date('2026-12-24T20:00:00.000Z'); // 25th, 1:30 AM IST
  const t = await startTestServer({ clock });
  ctx.after(() => t.close());
  const insert = t.db.prepare('INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)');
  insert.run('Yesterday', 'a@mail.example', 'Hi', '2026-12-24T18:00:00.000Z'); // 24th, 11:30 PM IST
  insert.run('Today', 'b@mail.example', 'Hi', '2026-12-24T19:00:00.000Z'); // 25th, 12:30 AM IST

  const res = await t.request('/api/stats');

  assert.equal(res.body.leadsToday, 1);
});
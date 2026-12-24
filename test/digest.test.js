import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { runDigest } from '../server/lib/digest.js';

process.env.TZ = 'UTC'; // the clock on AWS Lambda

test('summary includes leads received just after midnight IST', async () => {
  const db = openDb();
  migrate(db);
  const insert = db.prepare('INSERT INTO leads (name, email, message, created_at) VALUES (?, ?, ?, ?)');
  insert.run('Day before', 'a@mail.example', 'Hi', '2026-12-23T18:00:00.000Z'); // 23rd, 11:30 PM IST
  insert.run('After midnight', 'b@mail.example', 'Hi', '2026-12-23T19:00:00.000Z'); // 24th, 12:30 AM IST

  const result = await runDigest(db, { send: async () => {} }, new Date('2026-12-25T03:30:00.000Z'));

  assert.deepEqual(result.leads.map((l) => l.name), ['After midnight']);
});
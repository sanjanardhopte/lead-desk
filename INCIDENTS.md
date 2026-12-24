## Incident 4: Sales manager sees Accounts leads

**How I found it:** Signed in as Ravi (sales manager) and saw accounts leads. Compared the comment in access.js with the code.
**Cause:** Managers had the same rule as admins. The single-lead and add-note routes also had no access check.
**Fix:** Managers are limited to their team, and all three routes use leadScope.
**Test:** test/access.test.js

## Incident 5: Notes show up empty after the migration

**How I found it:** Opened leads and saw notes with an author and date but no text. The app reads the `content` column, so I checked migration 003, which creates it.
**Cause:** 003 copied `body` into `content` only `WHERE content IS NOT NULL`. A new column is empty (NULL) on every row, so nothing was copied.
**Fix:** Added migration 004, which copies `body` into `content` where `content` is NULL. 003 has already run in production, so I did not edit it. I also updated the seed script to fill `content`.
**Test:** test/migration.test.js creates an old note, runs the remaining migrations and checks that the text is kept.

## Incident 3: Leads list is slow

**How I found it:** Noticed a delay with many leads and read the list route.
**Cause:** It ran separate queries for each lead's owner and note count. Each query is a network round trip in production.
**Fix:** One query now returns leads, owner names and note counts. Migration 005 adds an index on notes.lead_id.
**Test:** test/performance.test.js
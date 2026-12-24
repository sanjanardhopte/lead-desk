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

## Incident 1: Late-night leads missing from the summary

**How I found it:** Compared the start and end times in digest.js. Only the end had the IST offset.
**Cause:** The start time used the server's time zone. AWS Lambda uses UTC by default, even in Mumbai, so leads from 12:00 to 5:30 AM IST were skipped. The README's statement that the server clock is IST is wrong.
**Fix:** Added +05:30 to the start time.
**Test:** test/digest.test.js sets the clock to UTC and checks a lead received at 12:30 AM IST.

## Incident 2: Leads today counter drops to zero

**How I found it:** Saw the counter at 0 and read the stats route.
**Cause:** The count was a variable in server memory. It was lost on restart, and each Lambda copy had its own. The day also changed at the server's midnight, not IST midnight.
**Fix:** The count now comes from the database, starting at midnight IST.
**Test:** test/stats.test.js

## Incident 6: Duplicate leads and thank-you messages

**How I found it:** Read the enquiry route and wrote a test that sends the same submission twice at once.
**Cause:** The server never checked `submission_id`, so every repeated tap saved a lead and sent an email.
**Fix:** Migration 005 makes `submission_id` unique. The lead is saved first, and the email is sent only for a new lead. The database enforces this, so it works with several copies of the API. A failed email is now logged and the lead is kept. Older duplicate rows are not deleted.
**Test:** test/duplicate.test.js

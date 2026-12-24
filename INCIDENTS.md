## Incident 4: Sales manager sees Accounts leads

**How I found it:** Signed in as Ravi (sales manager) and saw accounts leads. Compared the comment in access.js with the code.
**Cause:** Managers had the same rule as admins. The single-lead and add-note routes also had no access check.
**Fix:** Managers are limited to their team, and all three routes use leadScope.
**Test:** test/access.test.js
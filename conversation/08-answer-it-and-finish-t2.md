# 8. Answer it and finish T2

## Prompt

```text
Option 1. B10 and B13 are about records: after a merge, no query can return the values. Bytes that SQLite leaves in the file until it reuses the space are fine. Change B10, B13 and T2 in the spec to say that, keep secure_delete on, drop the two heavy-use tests, and finish T2.
```

## Answer from Claude Code

T2 is done, and all 12 tests pass. I haven't committed it.

**Spec changes** (`specs/merge-contacts.md`):
- B10 and B13 now say that no query can return the values after a merge, and that bytes left in the file until SQLite reuses the space are fine.
- T2 says the same, and is ticked.

**Code and tests:**
- `mergeContacts` in `src/contacts.js` deletes the other contact and returns the kept one unchanged.
- `secure_delete` stays on for every connection (`src/db.js`).
- I dropped the two heavy-use tests and added one that queries every table for the merged-away values.
- I kept the small database-file test, because it guards `secure_delete`. Its comment says it isn't a promise for every file layout.

**Before later tasks:** `mergeContacts` has no refusals yet, so merging a contact with itself would delete it. T4 covers that, and there's no API route until T6.

The unused `probe.mjs` is still at `[temporary folder]/probe.mjs`, outside the project, for you to delete.

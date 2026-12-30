# 11. Build T5

## Prompt

```text
Do T5 from @specs/merge-contacts.md and nothing else. Write the check first, then the code. If the spec turns out to be wrong or incomplete, stop and tell me instead of working around it.
```

## Answer from Claude Code

T5 is done: the whole merge, reads included, now runs in one transaction. All 28 tests pass, and I found nothing wrong or missing in the spec for this task.

**Checks written first** (`test/merge.test.js`):

| Check | Before the code | After |
|---|---|---|
| Delete fails after the kept contact is filled: both contacts unchanged, and a later merge still works | failed (kept contact was left changed) | passes |
| Both phones edited, then merged: the kept contact's edited phone wins (E8) | already passed | passes |
| Another connection can't save an edit while a merge is running | failed | passes |

The second check passed from the start because the merge already read the stored values. The third is one I added beyond your "Done when", since neither of those two tests shows that the reads are inside the transaction.

**Code** (`src/contacts.js`): `mergeContacts` now starts with `BEGIN IMMEDIATE`, commits on success and rolls back on any error, including refusals. The merge logic itself is unchanged.

I also ticked T5 in the spec. Nothing is committed.

One limit to know about: if a second process writes to the database during a merge, its write fails at once with "database is locked" instead of waiting. The same applies to a merge that starts while another process is writing. With the single server process this code runs as, merges don't overlap like that. If you plan to run several, a wait timeout would need to be added.

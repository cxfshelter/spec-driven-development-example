# 7. Build T2 and stop at a question

## Prompt

```text
Do T2 from @specs/merge-contacts.md and nothing else. Write the check first, then the code. If the spec turns out to be wrong or incomplete, stop and tell me instead of working around it.
```

## Answer from Claude Code

I'm writing up the result now: T2 is blocked by a gap in the spec around removing values from the database file.

T2 isn't finished: the basic merge works, but **it can't yet guarantee that merged-away values leave the database file**, and fixing that needs a decision from you. I haven't ticked T2 or committed anything.

**What happens** (11 tests pass, 2 fail):

| Database | Merged-away values still readable in the file |
|---|---|
| Plain delete, small test file | all 4 |
| `secure_delete` on, same test | none |
| `secure_delete` on from the start, after many edits and merges | 1 of 897 |
| Data written before this change, then merged with it on | 56 of 897 |

`secure_delete` erases what is deleted, but not the stale copies SQLite can leave behind when it moves records within the file. Existing customer data is the worse case.

**The gap in the spec:** B10 says a losing value "is not saved anywhere in the live database", and T2 says it isn't found in the database file. The spec doesn't say whether that means no record holds it, or no byte of the file does.

**Options:**
1. **Records only (my recommendation).** B10 means no query can return the value; leftover bytes are accepted until SQLite reuses the space. This fits a CRM where backups keep the values for 30 days anyway (N5). Change T2's "Done when" to match, and I'd drop the two heavy-use tests. If you have a legal erasure duty, choose 2 or 3 instead.
2. **Rewrite the file after each merge (`VACUUM`).** In a temporary trial, one rewrite after all the merges made both failing tests pass. But it can't run inside T5's transaction, it rewrites the whole database and holds up other writes, and it could fail after the merge is already saved.
3. **Rewrite the file on a schedule,** for example nightly. Merges stay simple, but B10 would need to say "gone within a day".

**What's in the working tree:**
- `src/contacts.js`: `mergeContacts`, which deletes the other contact and returns the kept one. It has no API route. It has no refusals yet (T4), so merging a contact with itself would delete it.
- `src/db.js`: `secure_delete` is now on for every connection. It's worth keeping under any option.
- `test/merge.test.js`: the T2 tests, including the two failing ones.

I also left a throwaway script at `[temporary folder]/probe.mjs`, outside the project. Running it and deleting it both needed approval, so it never ran and you can delete it. I put the same check into the tests instead.

Which option do you want?

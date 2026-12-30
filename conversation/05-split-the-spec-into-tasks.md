# 5. Split the spec into tasks

## Prompt

```text
Fill in section 7 of @specs/merge-contacts.md. Each task must be small enough to review on its own, name the B and E items it covers, and say how we check it. Mark tasks that wait for a U item. Then tell me which B or E items no task covers.
```

## Answer from Claude Code

I filled in section 7 of `specs/merge-contacts.md` with eight tasks. **No B or E item is left without a task:** B1–B18 and E1–E11 are all covered.

| Task | What it does | Covers |
|---|---|---|
| T1 | Deleted ids are never reused | B14, E4 |
| T2 | Basic merge function | B1, B7, B8, B10–B13, B17 |
| T3 | Fill empty fields | B9, B16 |
| T4 | Refusals and permissions | B3, B4, E2, E3, E9, E11 |
| T5 | One transaction | E6, E8 |
| T6 | API route | B2, B5, B6, B14, B15, E1, E4, E9, E10 |
| T7 | Merges sent together | E5, E7 |
| T8 | Record of merges (**waits for U18**) | B18 |

**Before you agree the list**
- **B18 is covered only by T8, which is blocked.** T1–T7 can be built now, but I'd hold the release until the security lead answers U18. If a record is required, merges made before it exists would go unrecorded.
- **T1 is there because of a problem in the current database setup.** `src/db.js` declares the id without `AUTOINCREMENT`, so SQLite can give a deleted newest contact's id to the next one created. An old link would then open a different person, and a resent merge could delete that new contact. This comes from how SQLite assigns ids; my attempt to reproduce it needed approval and did not run. T1 has to rebuild the existing table, so review it with care.
- **I chose the route and field names** in T6 (`POST /contacts/merge` with `keep` and `merge`), since the spec doesn't give them. Change them if you like.
- **One gap to watch in T6:** for a body such as `{"keep":1,"keep":2,"merge":3}`, `JSON.parse` silently takes the last `keep`. E9 says two of either is refused, so the route has to detect this, or you accept it as an exception.

I haven't committed the change or run the existing tests.

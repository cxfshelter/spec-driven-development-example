# 14. Compare the code with the spec

## Prompt

```text
Compare the changes on this branch with @specs/merge-contacts.md. For every B and E item, say done, partial or missing, and name the test that proves it. Then list behavior in the code that the spec doesn't mention.
```

## Answer from Claude Code

**28 items are done and 1 (B18) is missing, on purpose.** I did not run the tests: `npm test` needed approval. "Proves it" below means I read the test and it checks the behavior, not that I saw it pass.

You're on `main` with no separate branch, so I compared `d3bb4b9` ("Start") with `HEAD`.

In the test column, M is `test/merge.test.js` and A is `test/api.test.js`.

| Item | Status | Test that proves it |
|---|---|---|
| B1 two become one | Done | M: "merging keeps the older/newer contact…" |
| B2 API only | Done | A: "one request merges and answers…". **No test for "no other way"**; by reading, the route is the only caller |
| B3 admin merges any two | Done | M: "an admin merges two contacts owned by two other users" |
| B4 member must own both | Done | M: "a member merges two contacts they own", "…own only one of the two", "…own neither" |
| B5 no confirmation | Done | A: "one request merges and answers…" |
| B6 answer is the merged contact | Done | A: same test |
| B7 user picks which to keep | Done | M: "merging keeps the older/newer…" |
| B8 kept values stay | Done | M: same tests |
| B9 empty fields filled | Done | M: "a kept field that is missing is filled…" |
| B10 losing values gone | Done | M: "after a merge no query finds the other record or its values" |
| B11 kept owner | Done | M: "merging keeps the older/newer…" |
| B12 kept created date | Done | M: same tests |
| B13 other record deleted | Done | M: "after a merge no query finds…" |
| B14 old id not found | Done | A: "after a merge the old id is not found…" |
| B15 no undo | Done | **No test.** I found no undo or restore in the code |
| B16 blank or spaces is empty | Done | M: "a kept field that is blank / only spaces is filled…" |
| B17 invalid value stays | Done | M: "an invalid email on the kept contact stays" |
| B18 merge record has no values | **Missing** | None. No record exists; T8 waits for U18 |
| E1 no known token | Done | A: "a merge without a known token is refused…" |
| E2 missing or other workspace | Done | M: "a missing id is not found", "another workspace's id is answered like a missing id" |
| E3 merge with itself | Done | M: "…cannot be merged with itself, however its id is written"; A: "a merge of a contact with itself is refused" |
| E4 sent again | Done | A: "…and so is the same merge sent again" |
| E5 colliding merges | Done | A: "opposite merges of one pair sent together…" |
| E6 failure partway | Done | M: "a merge that fails at the delete leaves both contacts unchanged" |
| E7 shared kept contact | Done | A: "two merges into one contact sent together both succeed…" |
| E8 latest edits used | Done | M: "a merge uses the latest edits…", "no other connection can save an edit while a merge reads and writes" |
| E9 exactly one of each | Done | M: "a request must name exactly one…"; A: "…does not name one of each…", "…names keep or merge twice…" |
| E10 422 with message | Done | A: the four 422 tests (invalid JSON, not one of each, itself, not allowed) |
| E11 order of refusals | Done | M: "…answers before not found", "not found answers before not allowed" |

##### Behavior the spec doesn't mention

From this change:
1. **Unknown body fields are ignored.** `{"keep":1,"merge":2,"dry_run":true}` merges for real, and there is no undo. This is the one I'd decide on: refuse unknown fields, or write down that they're ignored.
2. **A locked database gives 500.** No busy timeout is set, so if another process holds the write lock, a merge fails at once with "something went wrong". E5's 404 holds for requests to the one server.
3. **`secure_delete` is on for the whole connection** (`src/db.js`), so it affects edits and other deletes too. B10 and B13 say leftover bytes are fine, so this goes further than required.
4. **The contact table is rebuilt at startup on old databases.** T1 asks for this, but sections 2–5 don't mention it. It copies only the eight known columns and recreates only the known index, so anything added by hand would be lost.
5. **The rebuild can't know about ids deleted before it.** If support had removed the highest id by hand, that id can still be given out once more.
6. **Ids are read loosely.** `"5.0"` and `" 5 "` mean contact 5, and `"abc"` gets 404 rather than 422.

Already there before this change, but relevant:
- The list returns at most 200 contacts.
- An ordinary edit does no validation, so it can blank a name or store an invalid email, which a merge then treats as B16 and B17 describe.

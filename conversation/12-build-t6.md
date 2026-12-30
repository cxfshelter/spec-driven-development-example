# 12. Build T6

## Prompt

```text
Do T6 from @specs/merge-contacts.md and nothing else. Write the check first, then the code. If the spec turns out to be wrong or incomplete, stop and tell me instead of working around it.
```

## Answer from Claude Code

T6 is done: `POST /contacts/merge` takes `keep` and `merge` in the body and answers with the merged contact. I wrote `test/api.test.js` first and saw 8 of its 9 tests fail before adding the route. The no-token test already passed, because authentication is checked before routing. All 37 tests now pass.

- **What changed:** the route is in `src/server.js`, T6 is ticked in the spec, and nothing is committed.
- **Repeated names:** E9 refuses "two of either", but `JSON.parse` would turn `{"keep":1,"keep":2,"merge":3}` into a merge that keeps contact 2. The route checks for a repeated `keep` or `merge` and answers 422.
- **Invalid JSON:** the merge route answers 422, as T6 asks. Create and edit still answer 500 for invalid JSON, as before, since section 5 says they must behave as they do now.
- **Review for B2 and B15:** the new route is the only way to start a merge, and there is no undo or restore.

I found nothing in the spec that was wrong or that stopped T6. One thing to watch before release: merging is now reachable by users, but U18 (whether merges must be recorded) is still open. If the security lead says yes, any merge made before T8 ships will have no record.

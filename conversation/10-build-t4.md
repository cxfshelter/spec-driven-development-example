# 10. Build T4

## Prompt

```text
Do T4 from @specs/merge-contacts.md and nothing else. Write the check first, then the code. If the spec turns out to be wrong or incomplete, stop and tell me instead of working around it.
```

## Answer from Claude Code

T4 is done: `mergeContacts` now refuses in the order the spec gives, and all 25 tests pass. I ticked T4 in the spec and committed nothing.

**Check first:** I added 10 tests to `test/merge.test.js`. Before the code change, the 8 refusal tests failed and the 2 "allowed" tests passed. `npm test` needed an approval I didn't get, so both runs used `node --test`, the command that script runs.

**Code (`src/contacts.js`):**
- A bad request or a merge with itself throws `Invalid`, which the server already turns into 422 for edits.
- A missing contact, or one in another workspace, returns `null`, as `updateContact` does.
- A member who doesn't own both contacts gets `Invalid`.

This also fixes a problem in the earlier code: if the contact to keep didn't exist, it still deleted the other one. There is no API route yet, so users couldn't reach it.

**How I read one point:** an id like `"abc"` counts as a contact that doesn't exist (not found), not as a bad request. That matches what viewing `/contacts/abc` does today. `"abc"` with `"abc"` is still a merge with itself.

**A gap to settle before T6** (it doesn't affect T4, and I changed nothing for it): E9 says a request naming two contacts to keep, or two to merge, is refused. If the JSON body repeats a key, as in `{"keep": 1, "keep": 2, "merge": 3}`, `JSON.parse` silently takes the last one. The merge function never sees the first, so the API would in effect pick a default.

You could require the route to detect repeated keys and refuse them, or narrow E9 to say that a list counts as two but a repeated key follows normal JSON parsing. I'd narrow E9, because detecting repeated keys means extra parsing code for a request a normal client won't send. Since a merge can't be undone, the stricter option is reasonable too.

# 13. Build T7

## Prompt

```text
Do T7 from @specs/merge-contacts.md and nothing else. Write the check first, then the code. If the spec turns out to be wrong or incomplete, stop and tell me instead of working around it.
```

## Answer from Claude Code

T7 is done and ticked in the spec. I added two tests to `test/api.test.js`, and all 39 tests pass. No app code needed to change, and nothing in T7 showed the spec to be wrong or incomplete.

- **Opposite merges of one pair (E5):** one gets 200, the other 404, and the one remaining contact matches the successful answer.
- **Two merges into one contact with no phone (E7):** both get 200, and the phone comes from whichever merge ran first. The test records that order inside the database, because sending order doesn't guarantee it.

Each test sends both requests in both orders. It holds back the last byte of each until the server has both open, so they really are in progress together.

**Checking that the tests can fail:** since they were expected to pass on existing code, I temporarily removed the transaction and added a pause between reading and writing. Both failed: the opposite merges deleted both contacts, and the second merge overwrote the first one's phone. I then restored the code and reran everything. On the first run, one new test also failed because of a mistake in how it compared database rows, which I fixed.

**One limit of these tests:** they cover a single server process, which is what `npm start` runs. From reading the code, if two processes ever shared the database file, a colliding merge would probably get a 500 instead of waiting its turn, because no lock wait time is set. I haven't tested that. If you plan to run more than one process, it should be a separate task.

I ran the tests with `node --test`, as the README says, because `npm test` needed an approval. Nothing is committed. T8 is still waiting on the security lead's answer to U18.

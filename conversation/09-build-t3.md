# 9. Build T3

## Prompt

```text
Do T3 from @specs/merge-contacts.md and nothing else. Write the check first, then the code. If the spec turns out to be wrong or incomplete, stop and tell me instead of working around it.
```

## Answer from Claude Code

T3 is done. A merge now fills the kept contact's empty fields (name, email, company, phone) from the other contact, and all 15 tests pass. I found nothing in the spec that was wrong or incomplete for this task.

- **Check first:** in `test/merge.test.js`, I added tests for a kept field that is missing, blank or only spaces. They cover all four fields except a missing name, which the database doesn't allow. All three failed before the code change.
- **Code:** the change is in `mergeContacts` in `src/contacts.js`. If both fields are empty, the kept contact's field is left as it is.
- **A fix to my test:** after the code change the tests still failed, although the values matched. The comparison was also checking the objects' prototypes, so I changed how it compares, not what it expects.
- **Spec:** I ticked T3. Nothing is committed.

I read "only spaces" (B16) literally, so a field holding only tabs or line breaks counts as a value and stays. If those should count as empty too, B16 needs to say so.

The merge is still unfinished in two ways that belong to later tasks. A missing `keep` id still deletes the other contact (T4), and the fill and delete aren't yet in one transaction (T5). There's no API route until T6, so users can't reach either.

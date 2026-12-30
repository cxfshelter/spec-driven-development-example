# 3. Read the spec as a tester

## Prompt

```text
Read @specs/merge-contacts.md as someone who has to test it. Which situations have no answer? Think about repeated clicks, expired links, missing permissions, two people at once and existing data. List at most ten, the most expensive mistakes first. Don't change the file.
```

## Answer from Claude Code

I read the spec against `src/` and found eight gaps, fewer than your limit of ten. They're ordered by my judgement of cost, with permanent data loss first. I didn't run anything or change any files.

1. **The kept contact's field is blank but not missing.** The kept phone is `""` or `"  "` and the other contact has a real number. B9 says "empty" without defining it. If only a missing value counts, the blank wins and the real number is deleted for good. Existing data can already look like this: create stores `""` for company and phone, and edit accepts any value, including a blank name or an invalid email (`src/contacts.js:11`, `:28`).
   **Decide:** do blank, whitespace-only and invalid values count as empty?

2. **Two merges share the kept contact** (part of U16). One user merges B into A while another merges C into A, and B and C have different phones. If A had none, whichever arrives first fills it, and the other number is lost. Both users get success.
   **Decide:** is first-come acceptable, or should the second be refused?

3. **Someone edits a contact just before it is merged away** (part of U16). A colleague corrects B's phone and is told it saved. An admin then merges B into A, and A's old phone wins. The correction disappears without anyone knowing.
   **Decide:** is that acceptable?

4. **A user merges the wrong pair, or keeps the wrong one, then writes to support.** B15 rules out undo in the product, but not whether support can restore from a backup. With no preview (B5), expect this to happen.
   **Decide:** can support recover it, and for how long?

5. **Someone asks who merged a contact away** (U18). The owner of B finds it gone and gets only "not found". A record that stores the old values would also contradict B10.
   **Ask the security lead:** is a record needed, and may it hold contact values?

6. **The request is unclear about what to keep.** For example, it doesn't say which contact to keep, names three, or has a missing or malformed id. N2 and B7 say what a good request contains, not what happens to a bad one.
   **Decide:** refuse all of these with nothing changed, and never pick a default.

7. **A refused merge has no defined answer.** This covers a member without ownership (B4) and a self-merge (E3). "Refused" could be 403 or 422; ordinary edits use 422 today. It's also open which answer wins for a self-merge of an id that doesn't exist.
   **Decide:** the status for each, and the order of the checks.

8. **"Nowhere in the stored data" meets backups and logs** (B10, B13). A tester can check the live tables, but the old values may survive in backups or in deleted space in the SQLite file.
   **Decide:** does B10 mean "not visible in the product" or "physically erased"?

**Your other categories**
- **Expired links:** there's nothing to specify. The feature has no links, and tokens have no expiry in the code. Old contact ids are covered by B14.
- **Repeated clicks:** E4 covers this. A client that lost the first response will see "not found" on retry, so it has to view the kept contact to confirm the merge worked.
- **Two people at once:** the current server does each database operation synchronously in one process. If the merge is written the same way, requests won't interleave halfway. The risk in items 2 and 3 is someone acting on out-of-date information.

One test to add even though E3 answers it: try a self-merge with the same id written two ways, such as `5` and `"05"`. A naive comparison could treat them as different and delete the contact.

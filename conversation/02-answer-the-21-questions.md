# 2. Answer the 21 questions

## Prompt

```text
Here are my answers to the questions in section 6 of @specs/merge-contacts.md. Move each answer into sections 1 to 5 as short B, E or other items, one rule per item with a check. Remove the questions that are answered. Leave the rest open, and don't add rules I didn't give you.

U1: Noor, product.
U2 and U3: Customers write to support, and support cleans up about 40 pairs a month by hand. It works when that is below 10 a month, two months after release.
U4: Through the API only for now.
U5: An admin can merge any two contacts of the workspace. A member only if they own both.
U6: No preview. The answer shows the merged contact.
U7: The user says which contact to keep.
U8 and U9: The kept contact's values win. Its empty fields are filled from the other one. A value that loses is not saved anywhere.
U10: Owner and created date stay those of the kept contact.
U11 to U13: The other contact is deleted for good. Opening it later says not found. No undo.
U14: Refused, nothing changes.
U15 and U16: Whoever comes second gets not found, and nothing changes.
U17: Yes, all or nothing.
U18: I don't know yet. I have to ask our security lead.
U19 to U21: Not now. Look at finding duplicates again when customers with more than 1,000 contacts ask for it. Nothing changes when a contact is created.
```

## Answer from Claude Code

I moved your answers into `specs/merge-contacts.md`. Two questions are still open. I haven't committed the change.

**Where the answers went**
- **Header and section 1:** Noor as owner, today's support cleanup (about 40 pairs a month) and the target of fewer than 10.
- **Section 2:** B2 to B15, covering who can merge, what the merged contact keeps and what happens to the other one.
- **Section 3:** E3 to E6, covering self-merge, repeats, collisions and all-or-nothing. I also added checks to E1 and E2.
- **Section 4:** N1 to N3, the things left out.
- **Section 5:** the line that pointed to U5 now points to B3 and B4.

I wrote the checks myself, so please read them as proposals.

**Still open**
- **U16, narrowed rather than removed.** "Whoever comes second gets not found" works when a merge has removed a contact the other request needs (E5). It doesn't settle these cases:
  - An edit lands just before a merge. Does the merge go ahead using the new values?
  - An edit of the kept contact arrives at the same time as a merge. That contact still exists, so "not found" would be odd.
  - Two merges share only the kept contact (A with B, and A with C). Should both succeed?

  My suggestion is to let all of these succeed, one after the other, with each using the latest values.
- **U18, the record of merges.** When you ask your security lead, mention that losing values aren't saved (B10), the other contact is deleted (B13) and there's no undo (B15). If they want the record to include the old values, B10 has to change. Settle this before building, because values from merges done without a record can't be recovered from the app's data.

Section 7 (tasks) is still the placeholder.

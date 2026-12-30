# Spec: Merge duplicate contacts

Status: agreed | Owner: Noor, product | Last changed: 2026-12-29

## 1. Why
Our customers end up with duplicate contacts: two records for the same person. They need a way to merge them into one. Today the product has no way to merge or remove a contact.
Today customers write to support, and support cleans up about 40 pairs a month by hand.
We'll know it works when: support cleans up fewer than 10 pairs a month, two months after release.

## 2. Behavior
Write what happens, not how it is coded.
- B1. When a user merges two contacts that are the same person, the two become one contact. Check: the contact list shows that person once where it showed them twice.
- B2. A merge is started through the API only, for now. Check: a merge request to the API merges the two contacts, and no other way to start one is added.
- B3. An admin can merge any two contacts of their workspace. Check: an admin merges two contacts owned by two other users, and it succeeds.
- B4. A member can merge two contacts only if they own both. Check: a member's merge of two contacts they own succeeds; if they own only one or neither, it is refused and neither contact changes.
- B5. The merge happens without a preview or confirmation step. Check: a single request completes the merge.
- B6. The answer to a merge shows the merged contact. Check: the values in the answer match what viewing the kept contact returns afterwards.
- B7. The user says which of the two contacts to keep. Check: merging the same kind of pair with each choice keeps the chosen one, whether it is the older or the newer.
- B8. Where the kept contact has a value for name, email, company or phone, that value stays. Check: with two different phone numbers, the merged contact has the kept contact's number.
- B9. Where a field of the kept contact is empty, it is filled from the other contact. Check: the kept contact has no phone and the other has one; the merged contact has that phone.
- B10. A value that loses is not kept in any record of the live database: after a merge, no query can return it. Bytes that SQLite leaves in the database file until it reuses the space are fine. Check: after a merge, a query of every table does not find the other contact's differing phone number.
- B11. The merged contact keeps the owner of the kept contact. Check: merge contacts with different owners; the owner is the kept contact's.
- B12. The merged contact keeps the created date of the kept contact. Check: merge contacts with different created dates; the date is the kept contact's.
- B13. The other contact's record is deleted for good from the live database: after a merge, no query can return it or its values. Bytes left in the database file are fine, as in B10. Check: after a merge, a query for its id finds no record.
- B14. Opening the other contact later says not found. Check: viewing it by its old id returns not found.
- B15. The product offers no way to undo a merge. Check: no undo or restore is added to the product.
- B16. A field that holds blank text or only spaces counts as empty (B9). Check: the kept contact's phone is blank in one case and only spaces in another, and the other contact has a phone; both times the merged contact has that phone.
- B17. An invalid value counts as a value, so it stays like any other (B8). Check: the kept contact has an invalid email and the other a valid one; the merged contact has the invalid one.
- B18. If there is a record of merges (U18), it holds no contact values. Check: after a merge, any such record contains no name, email, company or phone from either contact.

## 3. When things go wrong
- E1. If the request has no known token, then it is refused, as every request is today, and neither contact changes. Check: a merge without a known token is refused and both contacts are as before.
- E2. If either contact does not exist or belongs to another workspace, then it is treated as not found, neither contact changes, and nothing about the other workspace's contact is revealed. Check: a merge naming another workspace's contact gets the same answer as one naming an id that does not exist.
- E3. If a user tries to merge a contact with itself, then it is refused and nothing changes. Ids such as 5 and "05" name the same contact. Check: a merge naming one id twice, and one naming 5 and "05", are both refused and the contact still exists as before.
- E4. If a merge is sent again, or names a contact already merged away, then the answer is not found and nothing changes. Check: send the same merge twice; the second gets not found and the kept contact is as the first left it.
- E5. If two requests collide because one merge has already removed a contact the other needs, then the one that comes second gets not found and changes nothing. Check: two merges of the same pair with opposite choices, sent together; one succeeds, the other gets not found, and one contact remains.
- E6. If a merge fails partway, then both contacts are left exactly as they were. Check: force a failure between the steps of a merge; both contacts are unchanged.
- E7. If two merges share only the kept contact, then both go through, one after the other, and the second works with the values the first left. Check: the kept contact has no phone and each of the other two has a different one; send both merges together; both succeed, and the kept contact has the phone from the merge that went first.
- E8. If an edit of either contact is saved before the merge, then the merge uses the latest values, and the kept contact still wins (B8). Check: edit the phone of both contacts, then merge; the merged contact has the kept contact's edited phone.
- E9. If a request does not name exactly one contact to keep and exactly one to merge into it, then it is refused and nothing changes. The API never picks a default. Check: requests with either one missing, or with two of either, are refused and no contact changes.
- E10. If a merge is refused as a bad request (E9), as a merge with itself (E3) or as not allowed (B4), then the answer is 422 with a message, as for edits today. Check: each of the three gets 422 with a message.
- E11. If more than one refusal applies, then the first of these answers: bad request or merge with itself (422), not found (404), not allowed (422). Check: merging a missing id with itself gets 422; a member's merge naming a missing contact and one they do not own gets 404.

## 4. Not included
- N1. Finding or suggesting duplicates; the user picks the two. Look at this again when customers with more than 1,000 contacts ask for it. Check: the release adds no search or suggestion for duplicates.
- N2. Merging more than two contacts at once. Check: one merge request takes exactly two contacts.
- N3. Warning about or blocking a likely duplicate when a contact is created. Check: creating a contact with the same details as an existing one succeeds as it does today.
- N4. Restoring a merged-away contact. Support can restore it from the daily backup for 30 days, outside this feature. Check: the release adds no restore function.
- N5. Removing values from backups. Backups expire by themselves after 30 days. Check: a merge changes no backup.

## 5. Must stay as it is
- A user sees and changes only contacts in their own workspace.
- A request without a known token is refused.
- A member cannot change a contact someone else owns through an ordinary edit. An admin can. Merging has its own rules (B3, B4).
- Listing, viewing, creating and editing contacts behave as they do now for contacts that have not been merged.
- Contacts already stored are still there and usable after this feature is released.

## 6. Undecided
Stop and ask before building anything that depends on these.

- U18. Must there be a record of who merged what, and when? To ask: the security lead. Affects: section 2.

## 7. Tasks
Filled in after sections 1 to 6 are agreed.
Do them in order. The merge gets no API route until T6, so users cannot reach a half-built merge.

- [x] T1. Never give a deleted contact's id to a new contact, including in databases that already exist. Covers: B14, E4. Done when: a test deletes the newest contact, creates another and gets a new id; a test opens a database with the old table layout and finds every contact with the same id and values.
- [x] T2. Merge function, basic case: keep the chosen contact with its values, owner and created date, and delete the other's record so no query can return its values. Covers: B1, B7, B8, B10, B11, B12, B13, B17. Done when: function tests pass for keeping the older and keeping the newer; with different values, owners and dates the kept ones remain; an invalid kept email stays; the list shows the person once; the other record is gone and a query of every table does not find its differing phone number.
- [ ] T3. Fill the kept contact's empty fields from the other contact; blank text and only spaces count as empty. Covers: B9, B16. Done when: tests with the kept phone missing, blank and only spaces each end with the other contact's phone.
- [ ] T4. Refusals and permissions, in this order: bad request or merge with itself, not found, not allowed. Covers: B3, B4, E2, E3, E9, E11. Done when: tests show an admin merging two other users' contacts; a member merging two they own, and refused for one or neither; another workspace's id answered like a missing id; 5 with 5 and 5 with "05" refused; a missing or doubled keep or merge refused; a missing id with itself refused as a bad request; a member naming a missing contact and one they do not own told not found. Every refusal leaves all contacts unchanged.
- [ ] T5. Run the whole merge, reads included, in one transaction. Covers: E6, E8. Done when: a test forces the delete to fail after the kept contact is updated and finds both contacts unchanged; a test edits both phones, merges and gets the kept contact's edited phone.
- [ ] T6. API route: `POST /contacts/merge` with `keep` and `merge` in the body, answering with the merged contact. Covers: B2, B5, B6, B14, B15, E1, E4, E9, E10. Done when: API tests show one request completing the merge; the answer equal to a view of the kept contact; the old id and a repeated merge getting 404; no token getting 401 with nothing changed; 422 with a message for bad request (including a body that is not valid JSON), merge with itself and not allowed; and review finds no other way to start a merge and no undo or restore.
- [ ] T7. Tests for merges sent together through the API. Covers: E5, E7. Done when: opposite choices on one pair give one success, one 404 and one remaining contact; two merges into one kept contact with no phone both succeed, and its phone is the one the first merge filled in.
- [ ] T8. **Waits for U18.** Apply the security lead's answer: if a record is required, write it in the merge's transaction with no contact values; if not, close B18 with no code. Covers: B18. Done when: a test finds a record holding no name, email, company or phone from either contact, or U18 is answered "no record" in section 6. What the record holds and who can read it must be added to section 2 first.

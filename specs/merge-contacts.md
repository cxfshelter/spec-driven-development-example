# Spec: Merge duplicate contacts

Status: draft | Owner: Noor, product | Last changed: 2026-12-29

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
- B10. A value that loses is not saved anywhere. Check: after a merge, the other contact's differing phone number is nowhere in the stored data.
- B11. The merged contact keeps the owner of the kept contact. Check: merge contacts with different owners; the owner is the kept contact's.
- B12. The merged contact keeps the created date of the kept contact. Check: merge contacts with different created dates; the date is the kept contact's.
- B13. The other contact is deleted for good. Check: after a merge, its record is no longer stored.
- B14. Opening the other contact later says not found. Check: viewing it by its old id returns not found.
- B15. A merge cannot be undone. Check: the product offers no undo or restore.

## 3. When things go wrong
- E1. If the request has no known token, then it is refused, as every request is today, and neither contact changes. Check: a merge without a known token is refused and both contacts are as before.
- E2. If either contact does not exist or belongs to another workspace, then it is treated as not found, neither contact changes, and nothing about the other workspace's contact is revealed. Check: a merge naming another workspace's contact gets the same answer as one naming an id that does not exist.
- E3. If a user tries to merge a contact with itself, then it is refused and nothing changes. Check: the request is refused and the contact still exists as before.
- E4. If a merge is sent again, or names a contact already merged away, then the answer is not found and nothing changes. Check: send the same merge twice; the second gets not found and the kept contact is as the first left it.
- E5. If two requests collide because one merge has already removed a contact the other needs, then the one that comes second gets not found and changes nothing. Check: two merges of the same pair with opposite choices, sent together; one succeeds, the other gets not found, and one contact remains.
- E6. If a merge fails partway, then both contacts are left exactly as they were. Check: force a failure between the steps of a merge; both contacts are unchanged.

Other cases of two people acting at the same time are undecided (U16).

## 4. Not included
- N1. Finding or suggesting duplicates; the user picks the two. Look at this again when customers with more than 1,000 contacts ask for it. Check: the release adds no search or suggestion for duplicates.
- N2. Merging more than two contacts at once. Check: one merge request takes exactly two contacts.
- N3. Warning about or blocking a likely duplicate when a contact is created. Check: creating a contact with the same details as an existing one succeeds as it does today.

## 5. Must stay as it is
- A user sees and changes only contacts in their own workspace.
- A request without a known token is refused.
- A member cannot change a contact someone else owns through an ordinary edit. An admin can. Merging has its own rules (B3, B4).
- Listing, viewing, creating and editing contacts behave as they do now for contacts that have not been merged.
- Contacts already stored are still there and usable after this feature is released.

## 6. Undecided
Stop and ask before building anything that depends on these.

- U16. What happens when two requests touch the same contact and neither removes a contact the other needs? For example, an edit of either contact lands just before a merge, an edit of the kept contact arrives at the same time as a merge, or two merges share only the kept contact. Affects: section 3.
- U18. Must there be a record of who merged what, and when? To ask: the security lead. Affects: section 2.

## 7. Tasks
Filled in after sections 1 to 6 are agreed.
- [ ] T1. [One change that can be reviewed alone]. Covers: [B1]. Done when: [test or check].

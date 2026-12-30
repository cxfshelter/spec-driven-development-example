# Spec: Merge duplicate contacts

Status: draft | Owner: not named yet (U1) | Last changed: 2026-12-29

## 1. Why
Our customers end up with duplicate contacts: two records for the same person. They need a way to merge them into one. Today the product has no way to merge or remove a contact.
We'll know it works when: not decided yet (U2).

## 2. Behavior
Write what happens, not how it is coded.
- B1. When a user merges two contacts that are the same person, the two become one contact. Check: the contact list shows that person once where it showed them twice.

Who can do this, what the merged contact contains and what happens to the other record are undecided (U4 to U12).

## 3. When things go wrong
- E1. If the request has no known token, then it is refused, as every request is today, and neither contact changes.
- E2. If either contact does not exist or belongs to another workspace, then it is treated as not found, neither contact changes, and nothing about the other workspace's contact is revealed.

Other failures, including two people acting at the same time, are undecided (U14 to U17).

## 4. Not included
- Nothing has been ruled out yet (U19 to U21).

## 5. Must stay as it is
- A user sees and changes only contacts in their own workspace.
- A request without a known token is refused.
- A member cannot change a contact someone else owns through an ordinary edit. An admin can. Whether merging follows the same rule is U5.
- Listing, viewing, creating and editing contacts behave as they do now for contacts that have not been merged.
- Contacts already stored are still there and usable after this feature is released.

## 6. Undecided
Stop and ask before building anything that depends on these.

Ownership and success
- U1. Who owns this spec? Affects: the header.
- U2. What result would show that this works, and by when? Affects: section 1.
- U3. What goes wrong for customers today because of duplicates, and what do they do about them now? Affects: section 1.

Who and how
- U4. How does a user start a merge: through the API only, or also somewhere else? Affects: B1.
- U5. Who may merge: any member, only someone who owns both contacts, only someone who owns one of them, or only an admin? Affects: B1.
- U6. Does the user see the result and confirm it before the merge happens? Affects: B1.

The result
- U7. Which of the two contacts survives: the user's choice, the older one, or another rule? Affects: B1.
- U8. When both have a different name, email, company or phone, which value is kept? Can the user choose for each one? Is the other value saved anywhere? Affects: B1.
- U9. When one has a value and the other is blank, is the value carried over? Affects: B1.
- U10. Who owns the merged contact, and which created date does it keep? Affects: B1, U5.
- U11. What happens to the other record: deleted for good, or kept but hidden? Affects: B1, U13.
- U12. What does someone get when they open or edit the record that was merged away, for example from a saved link or another system: not found, or the surviving contact? Affects: B1.
- U13. Can a merge be undone? If so, by whom and for how long? Affects: B1, U11.

When things go wrong
- U14. What happens if a user tries to merge a contact with itself? Affects: section 3.
- U15. What happens if the same merge is sent twice, or one of the two was already merged away? Affects: section 3.
- U16. What happens if two people merge or edit the same contacts at the same time? Affects: section 3.
- U17. If a merge fails partway, must both contacts be left exactly as they were? Affects: section 3.
- U18. Must there be a record of who merged what, and when? Affects: B1, U13.

Scope
- U19. Should the product find or suggest duplicates, or does the user pick the two? Affects: section 4.
- U20. Is merging more than two contacts at once needed now? Affects: B1, section 4.
- U21. Should creating a contact warn about or block a likely duplicate? Affects: section 4, section 5.

## 7. Tasks
Filled in after sections 1 to 6 are agreed.
- [ ] T1. [One change that can be reviewed alone]. Covers: [B1]. Done when: [test or check].

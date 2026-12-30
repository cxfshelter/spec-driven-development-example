# 1. Draft the spec

## Prompt

```text
I want to add a way to merge two contacts that are the same person, because our customers end up with duplicates. Look at how this project handles something similar first. Then fill in sections 1 to 6 of @specs/merge-contacts.md. Describe behavior, not code. Put everything I haven't told you in section 6 as a question. Don't answer those yourself.
```

## Answer from Claude Code

I filled in sections 1 to 6 of `specs/merge-contacts.md` and left section 7 as the template had it.

**The closest existing behavior:** nothing in the project merges or deletes contacts. The nearest is editing one (`src/contacts.js:23`): it only finds contacts in your own workspace, and only the owner or an admin can change them. I kept workspace separation as a rule for merging. Whether the owner-or-admin rule also applies is a question for you (U5).

**The spec is thin on purpose.** You told me that customers get duplicates and want to merge them, so there is only one behavior (B1). The two error cases come from how the app already treats unknown tokens and other workspaces. The other choices are questions in section 6, and the owner and success measure are marked as undecided.

**Answer these first**, since they shape most of the rest:
- **U5:** who may merge?
- **U7 and U8:** which contact survives, and which values are kept when they differ?
- **U11 and U13:** is the other record deleted, and can a merge be undone?

**Problems I found in the current editing code** (from reading it; I didn't run anything):
- Editing doesn't repeat the checks done on creation, so an edit can save an invalid email or an empty name (`src/contacts.js:27`).
- An edit saves one field at a time. If a later field fails, the earlier ones stay changed, so merge shouldn't copy this approach (see U17).

I didn't change any code. If the merge needs to store something new, such as a hidden or merged-away marker, the existing database will need an upgrade step. `src/db.js` only creates tables that are missing and doesn't add columns to existing ones.

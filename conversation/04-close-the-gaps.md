# 4. Close the gaps

## Prompt

```text
Here are my answers to eight gaps someone found in @specs/merge-contacts.md. Put them into the B and E items and into section 4 or 5, one rule per item with a check, and change items that no longer fit. Keep U18 open. Don't add rules I didn't give you.

1. Blank text and text with only spaces count as empty (B9). An invalid value counts as a value and stays.
2. Two merges that share only the kept contact both go through, one after the other. The second one works with the values the first one left.
3. An edit that was saved before the merge counts. The merge uses the latest values, and the kept contact still wins. That answers U16.
4. Support can restore a contact from the daily backup for 30 days. That is not part of this feature.
5. U18 stays open. If there will be a record, it must not hold contact values.
6. A request that doesn't name exactly one contact to keep and exactly one to merge into it is refused, and nothing changes. The API never picks a default.
7. Refusals answer 422 with a message, like edits do today. Order: first a bad request or a merge with itself, then not found (404), then not allowed.
8. B10 means the live database. Backups expire by themselves after 30 days.
Also: 5 and "05" are the same contact, so merging them is a merge with itself.
```

## Answer from Claude Code

I've put your eight answers and the `05` rule into `specs/merge-contacts.md`. U18 is still open, and nothing is committed.

| Your answer | Where it went |
|---|---|
| 1. Blank and invalid values | New B16 and B17 |
| 2. Merges sharing the kept contact | New E7 |
| 3. Edit saved before a merge | New E8; U16 and the "undecided" line in section 3 are removed |
| 4. Restore from backup | New N4; B15 now says only that the product offers no undo |
| 5. No contact values in a record | New B18; U18 stays in section 6 |
| 6. Unclear keep or merge choice | New E9 |
| 7. Status codes and order | New E10 and E11 |
| 8. Live database and backups | B10 and B13 now say "live database"; new N5 |
| 5 and `05` | Added to E3 |

Existing item numbers are unchanged. I read "refusals answer 422" as covering bad requests, self-merges and not-allowed merges. A missing token is still refused as it is today (401), and not found is 404.

Two points your answers don't quite settle, which I haven't turned into rules:

- **Edits that arrive during a merge:** U16 also mentioned an edit of the kept contact arriving at the same time as a merge. E8 only covers edits saved before it. If an edit saved afterwards should simply apply to the merged contact, that could be one more E item.
- **Other ways of writing an id:** E3 names only 5 and `05`. Should forms like `5.0` or ` 5` also count as the same contact, or be refused as bad requests?

# Spec-driven development example with Claude Code

One feature, from a one-sentence request to tested code. The spec, all 14 prompts, Claude's answers and a commit for each step are in this repository, so you can read how the spec changed and what each prompt did.

The request was: *add a way to merge two contacts that are the same person, because our customers end up with duplicates.* The app is a small contacts API in Node.js that had 66 lines of code and 3 tests.

- **The finished spec:** [specs/merge-contacts.md](specs/merge-contacts.md)
- **The code it led to:** [src/contacts.js](src/contacts.js), [src/server.js](src/server.js) and [src/db.js](src/db.js), with [39 tests](test)
- **Every prompt and answer:** [conversation](conversation)

## The steps

| Step | Commit | What happened |
| --- | --- | --- |
| [Draft the spec](conversation/01-draft-the-spec.md) | [f6cdb40](https://github.com/cxfshelter/spec-driven-development-example/commit/f6cdb40) | One sentence went in. The draft came back with 21 open questions. |
| [Answer them](conversation/02-answer-the-21-questions.md) | [b12b0e5](https://github.com/cxfshelter/spec-driven-development-example/commit/b12b0e5) | We answered 20. One was for a security lead: must there be a record of who merged what? |
| [Read the spec as a tester](conversation/03-read-the-spec-as-a-tester.md), then [close the gaps](conversation/04-close-the-gaps.md) | [f385804](https://github.com/cxfshelter/spec-driven-development-example/commit/f385804) | Eight more situations had no answer, for example a phone number that is only spaces. |
| [Split it into tasks](conversation/05-split-the-spec-into-tasks.md) | [190ea11](https://github.com/cxfshelter/spec-driven-development-example/commit/190ea11) | Eight tasks. The last one waits for the security lead. |
| [Build T1](conversation/06-build-t1.md) | [a8758fd](https://github.com/cxfshelter/spec-driven-development-example/commit/a8758fd) | Fixes a problem nobody had asked about (see below). |
| [Build T2](conversation/07-build-t2-and-stop-at-a-question.md), then [answer a question](conversation/08-answer-it-and-finish-t2.md) | [2d03343](https://github.com/cxfshelter/spec-driven-development-example/commit/2d03343) | Claude stopped, because a sentence in the spec could mean two things. |
| Build [T3](conversation/09-build-t3.md), [T4](conversation/10-build-t4.md), [T5](conversation/11-build-t5.md), [T6](conversation/12-build-t6.md) and [T7](conversation/13-build-t7.md) | [443c21c](https://github.com/cxfshelter/spec-driven-development-example/commit/443c21c) to [572410f](https://github.com/cxfshelter/spec-driven-development-example/commit/572410f) | One task per session, one commit per task. |
| [Compare the code with the spec](conversation/14-compare-the-code-with-the-spec.md) | | 28 of 29 rules done. The missing one belongs to the task that waits. |

## Three moments worth a look

**A bug that showed up while planning.** The app let SQLite give the id of a deleted contact to the next new one. Nobody deleted contacts before, so it didn't matter. With merging, an old link could have opened a different person. Claude found it while it split the spec into tasks, and it became T1.

**A sentence with two meanings.** The spec said that a losing value "is not saved anywhere in the live database". Does that mean no query finds it, or that no byte of the file contains it? The build prompt says to stop when the spec is incomplete, so Claude stopped, showed what each reading would cost, and asked.

**A task that isn't done.** T8 is still open, because the question behind it is. The spec says so, and nobody had to guess.

## The same sentence without a spec

We also gave Claude Code only the sentence, twice, starting from the same code. Both times we got a working merge with 7 passing tests, after one prompt instead of 14. Claude told us most of what it had chosen. This is where the results differ:

| | Without a spec, both runs | With the spec |
| --- | --- | --- |
| The other contact | Hidden. Its values stay in the database. | Deleted, as the product owner decided |
| Record of who merged what | One run added it, the other didn't | Not built until somebody decides |
| The kept phone number is only spaces | It stays, and the real number disappears from view | Filled with the real number |
| Who may merge | Admins, or members who own both contacts | The same |

Hiding a contact may even be the better choice. The difference is who made it. For a change that is small and easy to undo, one prompt is enough. A merge deletes customer data, so we'd write the spec.

## Try it on your own project

1. Copy the [empty spec template](https://github.com/cxfshelter/prd-spec-plan-templates/blob/main/templates/spec.md) to `specs/your-feature.md`.
2. Use the [five prompts](https://github.com/cxfshelter/prd-spec-plan-templates/blob/main/prompts/spec.md) in order. Answer the questions yourself after the first and the second one.
3. Commit after each step, and start a new session for each task.

If that is too much for your change, our [free plugin](https://github.com/cxfshelter/planclue-plugin) asks the open questions once and writes a short plan.

## Run the app

It has no packages to install. We ran the tests on Node.js 24 and 26.

```sh
node --test
```

- `src/server.js` answers HTTP, `src/contacts.js` holds the rules, `src/db.js` opens the database.
- Requests carry `Authorization: Bearer <token>`. Each token belongs to one user, each user to one workspace.
- A user is an `admin` or a `member`.
- `POST /contacts/merge` with `{"keep": 5, "merge": 8}` merges contact 8 into contact 5.

## How we made this

We ran it on December 30, 2026, with Claude Code 2.1.358 and Claude Sonnet 5.6. Every prompt started a new session, except number 8. We ran the steps once and picked nothing out, so another run will ask other questions. The answers are as Claude wrote them, except that we replaced the path of a temporary folder and the number of the first commit. We played the product owner. The app, the company and the numbers are made up.

This example is by [PlanClue](https://planclue.com/en-US), which finds the open questions in an idea before there is any code. There is more about [spec-driven development with one file](https://planclue.com/en-US/templates/spec-driven-development) on our site. You can use everything here without naming us ([MIT No Attribution](LICENSE)). Claude and Claude Code are products of Anthropic. PlanClue is not affiliated with Anthropic.

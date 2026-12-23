# Contributing

This file contains the workflow and the writing rules of this project. The other rules are in
separate files:

| File                                         | Contents                                          |
| -------------------------------------------- | ------------------------------------------------- |
| [docs/architecture.md](docs/architecture.md) | Structure, layers, tests and delivery             |
| [docs/code-style.md](docs/code-style.md)     | Files, components, Angular, Spartan, names, JSDoc |
| [docs/testing.md](docs/testing.md)           | Test layers, queries, test layout and coverage    |
| [tests/CLAUDE.md](tests/CLAUDE.md)           | Integration and e2e rules (Gherkin)               |

## Contents

- [Planning](#planning)
- [Workflow](#workflow)
- [Work with Claude Code](#work-with-claude-code)
- [Commits and pull requests](#commits-and-pull-requests)
- [Definition of done](#definition-of-done)
- [Writing rules](#writing-rules)
- [Decisions, proposals and dependencies](#decisions-proposals-and-dependencies)

## Planning

Plan the work in vertical slices. The app then works after each merge, and each pull request stays
small.

- Make one GitHub milestone for each goal, for example the demo. A milestone can contain several
  releases.
- Make one issue for each slice. A slice is a thin change through all layers.
- Make sure that the app works after the merge of each slice.
- Write the acceptance criteria in Gherkin in the issue.
- Use the acceptance criteria as the `.feature` file of the slice.
- When the time runs out, stop after a slice. Move the remaining issues to the next milestone.

## Workflow

1. Select the next issue in the milestone.
2. Make a branch from `main`.
3. Write the test first. Then write the code.
4. Commit with a Conventional Commits message.
5. Open a pull request. Write `Closes #<issue>` in the description.
6. Make sure that CI passes.
7. Read the full diff. Run the app one time.
8. Merge the pull request.
9. When release-please opens or updates the Release PR, merge it after CI passes. The new version
   then goes live.

Do not push directly to `main`. Do not use `--no-verify` to skip the Git hooks.

| Rule                | Check                                                                     |
| ------------------- | ------------------------------------------------------------------------- |
| `Closes #<issue>`   | The job `linked-issue` of the workflow "PR checks"                        |
| No commit on `main` | The pre-commit hook stops the commit                                      |
| No `--no-verify`    | `.claude/settings.json` blocks the command for Claude Code. CI runs again |

A pull request from a bot and the Release PR of release-please do not need an issue.

## Work with Claude Code

Claude Code writes most of the code. A human owns each decision.

| Step   | Who         | Action                                                                    |
| ------ | ----------- | ------------------------------------------------------------------------- |
| Decide | Human       | Select the issue. Answer the open questions. Write an ADR for a decision. |
| Plan   | Claude Code | Make a plan in plan mode: the files, the tests and the edge cases.        |
| Check  | Human       | Correct the plan before Claude Code writes code.                          |
| Build  | Claude Code | Write the failing tests first. Then write the code until all checks pass. |
| Review | Human       | Read the full diff. Run the app. Ask Claude Code about each unclear line. |
| Ship   | Claude Code | Commit, push and open the pull request.                                   |
| Merge  | Human       | Merge the pull request. Claude Code does not merge.                       |

- Do not merge code that you cannot explain. The only exception is the code in `libs/ui`. See
  [Spartan and styling](docs/code-style.md#spartan-and-styling).
- `.claude/settings.json` blocks the merge commands of the GitHub CLI for Claude Code.
- Turn a repeated mistake into a lint rule, a CI check or a rule in the documentation.

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org) for each commit message:
  `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:` or `ci:`. commitlint checks this.
- Use Conventional Commits for each pull request title. A CI workflow checks this.
- GitHub squash-merges each pull request. The title becomes the commit on `main`.
- release-please uses these commits for the next version and the changelog.
- Fill in the pull request template.
- Each pull request has tests.

## Definition of done

A change is done when all these conditions are true:

- `pnpm lint`, `pnpm typecheck`, `pnpm test:coverage` and `pnpm test:integration` pass.
- `pnpm test:e2e` passes when the change touches a flow that calls the server.
- The coverage report shows 100% coverage. See [Coverage](docs/testing.md#coverage).
- axe finds no accessibility violations.
- The text follows the [writing rules](#writing-rules).
- An ADR records each architectural decision.

## Writing rules

All English text follows a subset of ASD-STE100 (Simplified Technical English). The rules apply to
documentation, Gherkin, code comments, commit messages and pull request descriptions. The STE
dictionary is not part of these rules.

| Rule                                    | Example                                                     |
| --------------------------------------- | ----------------------------------------------------------- |
| Max 20 words per instruction            | "Run `pnpm lint` before you push."                          |
| Max 25 words per description            | "The service stores the theme preference in local storage." |
| One instruction or topic per sentence   | Not: "Run the tests and fix the errors."                    |
| Active voice                            | "ESLint checks the names." Not: "The names are checked."    |
| Simple tenses                           | "The script merges the reports." Not: "will be merging".    |
| Imperative for instructions             | "Add a spec file." Not: "You should add a spec file."       |
| One word per meaning                    | Use "remove" each time, not "remove", "delete" and "drop".  |
| Keep articles                           | "Open the file." Not: "Open file."                          |
| No contractions                         | "do not", not "don't"                                       |
| Max six sentences per paragraph         | Split longer paragraphs.                                    |
| Lists or tables for complex information | Use a table, not a long paragraph.                          |

Review checks these rules.

## Decisions, proposals and dependencies

- Write an ADR for each architectural decision: `pnpm adr:new "Title"`. See
  [docs/adr](docs/adr/README.md).
- Set the final status of an ADR before the merge. `pnpm adr:check` checks this in CI.
- Write an RFC for a large change that needs discussion first: `pnpm rfc:new "Title"`. See
  [docs/rfc](docs/rfc/README.md).
- Get approval from the project owner before you add a dependency. Record the dependency in an ADR.
  The job `dependency-adr` fails when no ADR of the pull request names a new package.

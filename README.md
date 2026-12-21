# Voilà AI Dashboard

_Voor de juiste zet._

Voilà AI Dashboard answers questions about an order file. A user uploads a CSV file and asks a
question in Dutch, for example "Welke vestiging heeft de meeste orders te laat geleverd?". The app
shows the answer in a bar chart, with an explanation of the calculation.

This repository contains the client: an [Angular](https://angular.dev) app with
[Spartan NG](https://www.spartan.ng) on GitHub Pages. The server is in the private repository
`voila-server`. A Claude agent on the server chooses the calculation. Django checks that choice and
calculates the answer.

Open the live app: <https://noelherwig.github.io/voila-client/>. The access code is in the message
with the link to this repository.

## For reviewers

### Choices

| Choice                                                                                                                                                              | Reason                                                                                                                                                                                                       | Cost                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| The agent chooses the calculation, and Django calculates. See [How an answer is made](docs/architecture.md#how-an-answer-is-made).                                  | A language model can make an error in a number. Django gives the same numbers for the same choice.                                                                                                           | The app answers only questions about late orders per branch or per carrier.                                              |
| The agent uses the smallest Claude model, Haiku 5.5.                                                                                                                | A test asked Opus 5.5, Sonnet 5.5 and Haiku 5.5 the same 16 Dutch questions, three times each. Each model chose correctly each time. Haiku costs about 1/40 of Opus and answers as fast.                     | A small model can make more errors in questions that the test does not contain. A new type of question needs a new test. |
| The client and the server have separate repositories. See [ADR-0002](docs/adr/0002-use-separate-repositories-for-the-client-and-the-server.md).                     | The focus of this project is the frontend, and this repository contains only the frontend. Each repository also has one language and one set of rules.                                                       | The API contract is in two places.                                                                                       |
| An access code protects the server, not a login. See [ADR-0003](docs/adr/0003-let-the-user-enter-the-access-code-and-keep-it-in-local-storage.md).                  | Each question costs money. An access code needs less time than a login. The server also limits the questions per hour. The API key has a monthly spending limit and works only until shortly after the demo. | All users share one code. A login is on the [roadmap](docs/roadmap.md).                                                  |
| A new version goes live only after the e2e scenarios pass. See [ADR-0009](docs/adr/0009-deploy-main-only-after-the-e2e-scenarios-pass.md).                          | The scenarios use the real server and the real agent. They stop a broken version before the users see it.                                                                                                    | A deployment takes one to three minutes longer. It also stops when the server is down.                                   |
| The project does not review or unit test the generated Spartan components. See [ADR-0001](docs/adr/0001-do-not-review-or-unit-test-the-spartan-code-in-libs-ui.md). | The checks go to the code that this project writes. axe and the scenarios still test the components in the app.                                                                                              | An error in a component can stay unseen when no scenario shows it.                                                       |

### Quality

Each test is in the cheapest layer that can prove the behaviour.

| Layer       | What it proves                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit        | The logic and each branch of the code. The coverage of the own code is 100%.                                                                        |
| Integration | Each acceptance criterion and each edge case in the built app, with fixed answers of the server. The scenarios run in Chromium, Firefox and WebKit. |
| E2E         | The three questions of the client, with the real server and the real agent. The scenarios run before each deployment.                               |

GitHub blocks the merge of a pull request until these checks pass:

- The lint rules, which also check that each layer imports only from the layers below it.
- The types, the unit tests with 100% coverage, the integration scenarios and the size of the build.
- axe, which finds no serious or critical accessibility violations.
- A link to an issue, and an ADR for each new dependency.

The e2e scenario also proves the two calculation rules of the brief. The
[demo order file](demo/README.md) contains orders for both rules, so an error in a rule changes the
numbers in the scenario:

- An open order does not change the late percentage. If open orders counted, Zwolle would have 33,3%
  and not 40%.
- A delivery on the promised date is on time. If it were late, Utrecht would have 35 late orders and
  not 9.

The private repository of the server also has a unit test for each rule. You can check both rules by
hand with [small-orders.csv](demo/README.md#a-calculation-that-you-can-check-by-hand).

### Use of AI

Claude Code wrote most of the code. I made the decisions and checked the work.

| Step              | What I did                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Order of the work | I decided to make a working version first, and to improve the UX after that. [#23](https://github.com/noelherwig/voila-client/pull/23) to [#50](https://github.com/noelherwig/voila-client/pull/50) contain the working version. The UX work starts at [#53](https://github.com/noelherwig/voila-client/pull/53).                                                                                                                                   |
| Plan              | Claude Code made a plan for each slice. I corrected the plan before it wrote code. This saves work, because a plan is easier to change than code.                                                                                                                                                                                                                                                                                                   |
| Review            | I read the code of this repository before I merged it. The only exception is the generated code in `libs/ui`. I gave my feedback in the chat with Claude Code, so the pull requests have no review comments. The later commits show the changes, for example in [#23](https://github.com/noelherwig/voila-client/pull/23), [#35](https://github.com/noelherwig/voila-client/pull/35) and [#76](https://github.com/noelherwig/voila-client/pull/76). |
| Merge             | I merged each pull request. The settings of this repository block the merge commands for Claude Code.                                                                                                                                                                                                                                                                                                                                               |

Claude Code also wrote the server. I read that code, but my backend knowledge is limited. I cannot
confirm that each line is correct. The e2e scenario therefore compares the answers of the server
with known numbers.

A repeated mistake becomes a lint rule, a CI check or a rule in the documentation. Claude Code then
gets the same feedback each time. [CONTRIBUTING.md](CONTRIBUTING.md#work-with-claude-code) describes
the full workflow.

### Another client tomorrow

| The other client has                              | What changes                                                                                                                                                     |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The same columns with other branches and carriers | Nothing. Try it with [other-client-orders.csv](demo/README.md#a-different-client).                                                                               |
| Other column names                                | The server needs a list for each client that links their column names to the known columns.                                                                      |
| Other questions, for example about revenue        | The server needs a new calculation with its own tests, and a new entry in the allowlist. The client needs the text and the number format of the new calculation. |

The agent then still only chooses, and Django still checks each choice and calculates.

### In hindsight

- **The polish of the UI.** I would spend less time on it. Most of the work after the first working
  version went to the UI.
- **The API contract.** I would generate the types of the client from the server from the start. The
  contract is now written by hand in two repositories, and only the e2e scenarios find a difference.
  This is on the [roadmap](docs/roadmap.md).
- **The review of the server.** I would ask a backend developer to review the server early. My own
  review could not confirm that each line is correct.
- **The order counts.** The first plan said that only the server counts the orders. The file step now
  also counts them in the client, to show the numbers before the first question. Two places can then
  give a different number.

## Contents

| Area       | Contents                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------ |
| App        | Angular (zoneless, strict), Tailwind CSS, Spartan NG with a light, dark and system theme         |
| Tests      | Vitest and jsdom (unit, 100% coverage), Playwright BDD and axe (integration and e2e)             |
| Quality    | ESLint with architecture boundaries and local rules, Prettier, Husky, lint-staged, commitlint    |
| GitHub     | CI, deployment to Pages, PR previews, CodeQL, release-please, Dependabot, PR and issue templates |
| AI tooling | `CLAUDE.md`, MCP servers (Angular CLI, Spartan, Playwright), Spartan skills, a lint hook         |

## Documentation

| File                                         | Contents                              |
| -------------------------------------------- | ------------------------------------- |
| [CLAUDE.md](CLAUDE.md)                       | Instructions for Claude Code          |
| [CONTRIBUTING.md](CONTRIBUTING.md)           | Workflow and writing rules            |
| [demo](demo/README.md)                       | Order files for a demo                |
| [docs/adr](docs/adr/README.md)               | Architecture decisions (MADR)         |
| [docs/architecture.md](docs/architecture.md) | Structure, layers, tests and delivery |
| [docs/brief.md](docs/brief.md)               | The assignments behind this project   |
| [docs/code-style.md](docs/code-style.md)     | Code rules                            |
| [docs/domain.md](docs/domain.md)             | Domain words                          |
| [docs/ideas.md](docs/ideas.md)               | Ideas that are not decided            |
| [docs/rfc](docs/rfc/README.md)               | Proposals                             |
| [docs/roadmap.md](docs/roadmap.md)           | Decided work for later                |
| [docs/testing.md](docs/testing.md)           | Test rules                            |
| [tests/CLAUDE.md](tests/CLAUDE.md)           | Integration and e2e rules (Gherkin)   |

## Getting started

You need Node (the version in `.nvmrc`) and pnpm. Run `corepack enable` to get the correct pnpm
version.

```bash
pnpm install
pnpm start                     # http://localhost:4200
```

The app calls the live server on Render. You do not need to start a server.

1. Open `http://localhost:4200`.
2. Type the access code in the field "Toegangscode" and choose "Inloggen". The code is in the
   message with the link to this repository.
3. Select the order file `demo/demo-orders.csv`.
4. Ask a question, for example "Welke vestiging heeft de meeste orders te laat geleverd?".

The server stops when nobody uses it. The first answer can then take about a minute. The API key of
the server is temporary. After the demo, the app still opens, but it gives no answers.

The integration and e2e tests need browsers. Run `pnpm exec playwright install` before you run these
tests.

### Example questions

Ask these questions in this order about `demo/demo-orders.csv`. The second and the fourth question are
follow-up questions.

| Question                                                                  | Expected answer                                                  |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| "Welke vestiging heeft de meeste orders te laat geleverd?"                | Utrecht: 9 late orders of 60 delivered orders                    |
| "En bij welke vestiging is het percentage te late leveringen het hoogst?" | Zwolle: 40%, 4 late orders of 10 delivered orders                |
| "Welke vervoerder levert het vaakst te laat?"                             | PakketPlus: 8 late orders of 39 delivered orders                 |
| "Laat het als percentage zien."                                           | Vlot Transport: 21,4%, 6 late orders of 28 delivered orders      |
| "Hoeveel orders zijn per vestiging te laat geleverd?"                     | Utrecht 9, Eindhoven 6 and Zwolle 4                              |
| "Wat is de omzet per vestiging?"                                          | No answer. The order file has no data for revenue.               |
| "Hoe tevreden zijn de klanten per vestiging?"                             | No answer. The order file has no data for customer satisfaction. |

The [demo guide](demo/README.md) explains the answers and contains more order files.

## Scripts

| Command                               | Action                                                        |
| ------------------------------------- | ------------------------------------------------------------- |
| `pnpm start`                          | Starts the dev server                                         |
| `pnpm build`                          | Makes a production build. It fails above the bundle budgets   |
| `pnpm lint` / `pnpm lint:fix`         | Runs ESLint, with the architecture boundaries                 |
| `pnpm format`                         | Runs Prettier                                                 |
| `pnpm typecheck`                      | Checks the types of the app and the tests                     |
| `pnpm test:unit`                      | Runs the unit tests (jsdom). Watch: `pnpm test:unit:watch`    |
| `pnpm test:coverage`                  | Runs the unit tests and fails below 100% coverage             |
| `pnpm test:integration`               | Runs the integration scenarios with a fixed API, and axe      |
| `pnpm test:e2e`                       | Runs the e2e scenarios. Set `VOILA_ACCESS_CODE` first         |
| `pnpm test:ui`                        | Opens the Playwright UI for the integration and e2e scenarios |
| `pnpm features:check`                 | Checks the feature files and the unused steps                 |
| `pnpm ng g @spartan-ng/cli:ui <name>` | Adds a Spartan component                                      |
| `pnpm adr:new "Title"`                | Makes a new architecture decision record                      |
| `pnpm rfc:new "Title"`                | Makes a new request for comments                              |
| `pnpm adr:check`                      | Checks that each ADR has a final status                       |
| `pnpm test:scripts`                   | Runs the tests of the scripts and local ESLint rules          |

## Repository setup

Run the one-time setup with the [GitHub CLI](https://cli.github.com) after the first **Deploy**
run. On Windows, use Git Bash.

```bash
bash scripts/setup-repo.sh
```

The script sets squash-only merges, a ruleset for `main` with required checks, the Actions
permissions, Dependabot alerts and GitHub Pages.

## Deployment

- Each push to `main` that passes CI and the e2e scenarios goes to GitHub Pages.
- Each pull request gets a preview at `<pages-url>/pr-preview/pr-<number>/`. The workflow removes
  the preview when the pull request closes.
- Before each deployment, the workflow "E2E" runs the e2e scenarios against the real server.
- Merge the Release PR after each slice. The merge makes a version tag and a GitHub Release.

## AI-assisted development

Open the project in [Claude Code](https://claude.com/claude-code). Claude Code uses these files:

| File                     | Contents                                                                  |
| ------------------------ | ------------------------------------------------------------------------- |
| `CLAUDE.md`              | Loads the README, CONTRIBUTING.md and the files in `docs/` with the rules |
| `tests/CLAUDE.md`        | The integration and e2e rules                                             |
| `.mcp.json`              | The Angular CLI, Spartan and Playwright MCP servers                       |
| `.claude/settings.json`  | Permissions and a hook that formats and lints each edit                   |
| `.claude/skills/spartan` | Spartan component skills                                                  |

- The MCP servers run from `node_modules`. Run `pnpm install` first.

## License

[MIT](LICENSE)

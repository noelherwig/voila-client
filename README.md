# Angular Spartan Template

A blank template for apps with [Angular](https://angular.dev) and
[Spartan NG](https://www.spartan.ng) on GitHub Pages. The app has no features yet. It has a shell,
a theme toggle, tests, linting, CI/CD, documentation and AI tooling.

## Contents of the template

| Area       | Contents                                                                                                  |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| App        | Angular (zoneless, strict), Tailwind CSS, Spartan NG with a light, dark and system theme                  |
| Tests      | Vitest and jsdom (unit), Vitest browser mode (integration), Playwright BDD and axe (e2e), merged coverage |
| Quality    | ESLint with architecture boundaries, Prettier, Husky, lint-staged, commitlint                             |
| GitHub     | CI, deployment to Pages, PR previews, CodeQL, release-please, Dependabot, PR and issue templates          |
| AI tooling | `CLAUDE.md`, MCP servers (Angular CLI, Spartan, Playwright), Spartan skills, a lint hook                  |

## Documentation

| File                                         | Contents                              |
| -------------------------------------------- | ------------------------------------- |
| [CLAUDE.md](CLAUDE.md)                       | Instructions for Claude Code          |
| [CONTRIBUTING.md](CONTRIBUTING.md)           | Workflow and writing rules            |
| [docs/adr](docs/adr/README.md)               | Architecture decisions (MADR)         |
| [docs/architecture.md](docs/architecture.md) | Structure, layers, tests and delivery |
| [docs/code-style.md](docs/code-style.md)     | Code rules                            |
| [docs/rfc](docs/rfc/README.md)               | Proposals                             |
| [docs/testing.md](docs/testing.md)           | Test rules                            |
| [e2e/CLAUDE.md](e2e/CLAUDE.md)               | E2E rules                             |

## Getting started

You need Node (the version in `.nvmrc`) and pnpm. Run `corepack enable` to get the correct pnpm
version.

```bash
pnpm install
pnpm exec playwright install   # browsers for the integration and e2e tests
pnpm start                     # http://localhost:4200
```

## Scripts

| Command                               | Action                                                      |
| ------------------------------------- | ----------------------------------------------------------- |
| `pnpm start`                          | Starts the dev server                                       |
| `pnpm build`                          | Makes a production build. It fails above the bundle budgets |
| `pnpm lint` / `pnpm lint:fix`         | Runs ESLint, with the architecture boundaries               |
| `pnpm format`                         | Runs Prettier                                               |
| `pnpm typecheck`                      | Checks the types of the app, the tests and the e2e tests    |
| `pnpm test:unit`                      | Runs the unit tests (jsdom). Watch: `pnpm test:unit:watch`  |
| `pnpm test:integration`               | Runs the integration tests (real Chromium)                  |
| `pnpm test:coverage`                  | Runs both layers and makes one coverage report              |
| `pnpm e2e`                            | Runs the Gherkin e2e scenarios with axe                     |
| `pnpm e2e:check`                      | Checks the feature files and the unused e2e steps           |
| `pnpm ng g @spartan-ng/cli:ui <name>` | Adds a Spartan component                                    |
| `pnpm adr:new "Title"`                | Makes a new architecture decision record                    |
| `pnpm rfc:new "Title"`                | Makes a new request for comments                            |
| `pnpm adr:check`                      | Checks that each ADR has a final status                     |
| `pnpm test:scripts`                   | Runs the tests of the scripts and local ESLint rules        |

## Start a new project from this template

1. On GitHub, click **Use this template** → **Create a new repository**. Make the repository
   public. GitHub Pages is free only for public repositories.
2. The first push starts the **Template init** workflow. The workflow renames the app to the
   repository name. It also resets the version and the changelog.
3. Pull the commit of the workflow before you start.
4. You can remove `.github/workflows/template-init.yml` after that.
5. Wait for the first **Deploy** run. This run makes the `gh-pages` branch.
6. Run the one-time setup with the [GitHub CLI](https://cli.github.com). On Windows, use Git Bash.

   ```bash
   bash scripts/setup-repo.sh
   ```

   The script sets squash-only merges, a ruleset for `main` with required checks, the Actions
   permissions, Dependabot alerts and GitHub Pages.

7. Optional: add a fine-grained token as the `RELEASE_PLEASE_TOKEN` secret. CI then also runs on
   the Release PRs of release-please. See `.github/workflows/release-please.yml`.

For the template repository, run `bash scripts/setup-repo.sh --template`. The script then also
marks the repository as a template.

## Deployment

- Each push to `main` that passes CI goes to GitHub Pages.
- Each pull request gets a preview at `<pages-url>/pr-preview/pr-<number>/`. The workflow removes
  the preview when the pull request closes.
- A merge of the Release PR makes a version tag and a GitHub Release.

## AI-assisted development

Open the project in [Claude Code](https://claude.com/claude-code). Claude Code uses these files:

| File                     | Contents                                                                  |
| ------------------------ | ------------------------------------------------------------------------- |
| `CLAUDE.md`              | Loads the README, CONTRIBUTING.md and the files in `docs/` with the rules |
| `e2e/CLAUDE.md`          | The e2e rules                                                             |
| `.mcp.json`              | The Angular CLI, Spartan and Playwright MCP servers                       |
| `.claude/settings.json`  | Permissions and a hook that formats and lints each edit                   |
| `.claude/skills/spartan` | Spartan component skills                                                  |

- The MCP servers run from `node_modules`. Run `pnpm install` first.

## License

[MIT](LICENSE)

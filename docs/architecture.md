# Architecture

This page describes the structure of the app and the tools around it. It shows the current state.
The workflow is in [CONTRIBUTING.md](../CONTRIBUTING.md). The code rules are in
[code-style.md](./code-style.md). The test rules are in [testing.md](./testing.md). The decisions
of the project are in the [ADRs](./adr/README.md).

## Technology

| Area              | Tool                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------ |
| Framework         | Angular: standalone components, signals, zoneless, `OnPush` as the default                 |
| Build / workspace | Angular CLI (not Nx)                                                                       |
| UI components     | Spartan NG (brain and helm), Tailwind CSS, neutral theme                                   |
| Language          | Dutch UI text directly in the templates, no i18n library. Code and docs in English         |
| Package manager   | pnpm, with the version in the `packageManager` field of `package.json`                     |
| Tests             | Vitest with jsdom (unit), Playwright BDD with axe (integration and e2e)                    |
| Code quality      | ESLint (also for Playwright and Testing Library), Prettier, Husky, lint-staged, commitlint |
| Repository and CI | GitHub, GitHub Actions, CodeQL, Dependabot, release-please                                 |
| Hosting           | Single-page application on GitHub Pages                                                    |
| Backend           | `voila-server`: Django and the Claude API on Render, in a separate repository              |

## Repositories

The client and the server have separate repositories.

| Repository     | Contents                            | Tools      | Deployment   |
| -------------- | ----------------------------------- | ---------- | ------------ |
| `voila-client` | This Angular app                    | pnpm, Node | GitHub Pages |
| `voila-server` | The Django API and the Claude agent | uv, Python | Render       |

- The API contract is in two places: `src/open-api/voila-server.ts` in the client and the README
  of the server. A change of the contract needs a pull request in each repository.
- Only the e2e scenarios call the real server. The integration scenarios replace the API with
  fixed answers.
- [ADR-0002](adr/0002-use-separate-repositories-for-the-client-and-the-server.md) records the
  reasons, the costs and the monorepo options.

## How an answer is made

The diagram shows how Angular, Django and the Claude agent work together for one question.

```mermaid
sequenceDiagram
    actor User
    participant Angular as Angular<br/>(browser)
    participant Django as Django<br/>(Render)
    participant Agent as Claude agent<br/>(Claude API)

    User->>Angular: Selects an order file and asks a question
    Angular->>Django: Order file, question, earlier questions, access code
    Django->>Django: Checks the access code and the columns
    Django->>Agent: Question, earlier questions, column names
    Note over Django,Agent: The agent never gets the orders
    Agent-->>Django: Choice: metric, grouping and target, the missing data, or help
    Django->>Django: Checks the choice against the allowlist

    alt The choice is allowed
        Django->>Django: Calculates the groups
        Django-->>Angular: Groups, summary, explanation
        Angular-->>User: Answer card with a bar chart
    else The order file cannot answer the question
        Django-->>Angular: Missing data, explanation
        Angular-->>User: Message with the missing data
    else The user asks what the app can do
        Django-->>Angular: Help, no calculation
        Angular-->>User: Help card with example questions
    else The choice is not allowed
        Django-->>Angular: Error, no calculation
        Angular-->>User: Error message
    end
```

- The agent only chooses. It gets the question, the earlier questions and the column names. It never
  gets the orders.
- Django compares each choice with a fixed list, the allowlist. The list has two metrics (late count
  and late percentage) and two groupings (branch and carrier).
- The list also has three targets: the highest group, the lowest group and no single group.
- Django also checks that the order file has the column of the grouping.
- Django does not calculate a choice that is not on the list. The app then shows an error.
- Django calculates each number and writes the summary and the explanation. Only delivered orders
  count.

## Source layout

```
src/
├── main.ts                    bootstrap only
├── environments/              build settings: the URL of the live server (ADR-0015)
├── open-api/                  voila-server.ts: the types of the API contract (ADR-0006, ADR-0008)
├── styles.css                 Tailwind and the Spartan theme variables (semantic tokens)
├── app/
│   ├── app.ts, app.html       root component with the <router-outlet>
│   ├── app.config.ts          app-wide providers
│   ├── app.routes.ts          top-level routes: the login page, and the shell with lazy pages
│   ├── core/                  app-wide code that the app loads one time
│   │   ├── auth/              AccessCodeStore, accessCodeInterceptor, accessCodeGuard, loginPageGuard
│   │   │   ├── access-code-form/  AccessCodeForm component (the field "Toegangscode")
│   │   │   └── log-out-button/    LogOutButton component (the button "Uitloggen")
│   │   ├── app-info.ts        app name and similar constants
│   │   ├── app-logo/          AppLogo component (the knight and the app name)
│   │   ├── error-handling/    GlobalErrorHandler
│   │   ├── http/              errorInterceptor and SERVER_URL
│   │   ├── shell/             Shell component (header, skip link, <router-outlet>)
│   │   └── theme/             ThemeSettings, the media query token, theme types
│   │       └── theme-toggle/  ThemeToggle component
│   ├── shared/                reusable code without business logic
│   │   └── browser-tokens.ts  WINDOW and LOCAL_STORAGE
│   ├── pages/                 one folder for each route target
│   │   ├── dashboard/         start page: heading and the order analysis (Dashboard)
│   │   ├── login/             login page: the access code form and an image (Login, ADR-0010)
│   │   └── not-found/         page for the wildcard route (NotFound)
│   └── features/              domain code: one folder for each area
│       └── order-analysis/    Conversation (state), OrderAnalysisApi and OrderAnalysisBoard with its children (ADR-0014)
└── testing/                   test setup and test helpers
libs/ui/                       generated Spartan helm components (@spartan-ng/helm/<name>)
tests/                         Playwright BDD features and steps (integration and e2e)
eslint-rules/                  local ESLint rules
scripts/                       repository scripts (coverage, Pages base href, Pages server, feature checks, PR checks, ADR and RFC files, ADR check)
demo/                          order files for a demo, also for the scenarios
docs/                          architecture, ADRs and RFCs
```

## Layers and dependency rules

ESLint (`eslint-plugin-boundaries`) checks these rules. `pnpm lint` shows each violation as an
error.

| Code                                                    | Can import                                              |
| ------------------------------------------------------- | ------------------------------------------------------- |
| Root files (`app.ts`, `app.config.ts`, `app.routes.ts`) | all code                                                |
| `pages/<page>`                                          | its own folder, `features`, `core`, `shared`, `libs/ui` |
| `core`                                                  | `core`, `shared`, `libs/ui`, `src/environments`         |
| `features/<name>`                                       | its own folder, `core`, `shared`, `libs/ui`, `open-api` |
| `shared`                                                | `shared`, `libs/ui`                                     |
| `src/open-api`, `src/environments`                      | nothing                                                 |
| `*.spec.ts`                                             | the code above, and `src/testing`                       |

```
          root (app.ts, app.config.ts, app.routes.ts) ──► each layer below
             │
             ▼
           pages
             │
     ┌───────┼──────────────┐
     ▼       ▼              ▼
 features ──► core ──► shared ──► libs/ui
     │                   ▲           ▲
     └───────────────────┴───────────┘
```

Each layer imports only from the layers below it. The root files can import each layer.

- A page is thin: layout, heading and feature components. The domain state and logic stay in
  the feature.
- A page does not import from a different page.
- A page does not inject, store or load data. ESLint (`no-restricted-imports`) checks this.
- `app.routes.ts` loads only pages and the shell. ESLint (`no-restricted-syntax`) checks this.
- A feature does not import from a different feature. When two features use the same code, move
  that code to `shared` or `core`.
- When two pages use the same domain component, keep it in its feature. Do not put shared code
  directly in `pages/` or `features/`. ESLint reads each folder there as a page or a feature.
- Code without business logic goes to `shared`. App-wide code and singletons go to `core`.
- Only a feature imports the API contract in `src/open-api`. Only `core` reads the build settings
  in `src/environments`.
- Use the path aliases `@pages/*`, `@features/*`, `@core/*`, `@shared/*`, `@testing/*` and
  `@open-api/*`.

### Where code goes

| Code                                                     | Location                                               |
| -------------------------------------------------------- | ------------------------------------------------------ |
| A thin page: a component that a route loads              | `pages/<page>/`                                        |
| A tab or a sub-page of a page                            | A subfolder in the folder of that page                 |
| A component with domain state or domain logic            | `features/<name>/<component>/`                         |
| A child component that only one component uses           | The folder of that component                           |
| A domain service, a domain type, a domain function       | `features/<name>/`                                     |
| The state of a feature                                   | A service in `features/<name>/`, provided by a parent  |
| A singleton service, an interceptor, an error handler    | `core/`                                                |
| A type of the API contract                               | `src/open-api/voila-server.ts`                         |
| The API calls of a feature                               | An API service in `features/<name>/`                   |
| The layout of the app                                    | `core/`                                                |
| A pipe, a directive, a utility, a wrapper around Spartan | `shared/`                                              |
| A Spartan helm component                                 | `libs/ui/`, with `pnpm ng g @spartan-ng/cli:ui <name>` |
| A test helper, a fake, a setup file                      | `src/testing/`                                         |

## Runtime wiring

`app.config.ts` registers these app-wide providers:

- `provideBrowserGlobalErrorListeners()`, and `GlobalErrorHandler` as the `ErrorHandler`
- `provideRouter(routes, withComponentInputBinding())`, which binds route parameters to component
  inputs
- `provideHttpClient(withInterceptors([accessCodeInterceptor, errorInterceptor]))`.
  `accessCodeInterceptor` adds the access code to each request to `SERVER_URL`. After a 401 of the
  server, it removes the code and opens the login page.
- `provideSpartanHlm()`

`app.routes.ts` loads each page in `pages/` and the shell lazily with `loadComponent`. Each route
sets its own `title` from `APP_NAME` in `core/app-info.ts`.

| Route   | Layout                      | Page              | Guard                                             |
| ------- | --------------------------- | ----------------- | ------------------------------------------------- |
| `login` | none                        | `pages/login`     | `loginPageGuard`: with a code, `/` opens          |
| `''`    | `Shell` (header, skip link) | `pages/dashboard` | `accessCodeGuard`: without a code, `/login` opens |
| `**`    | `Shell`                     | `pages/not-found` | none                                              |

- The shell is a layout route. Its `<router-outlet>` shows the pages inside it.
- The initial bundle does not contain the shell. The shell then can grow without a change to the
  initial bundle. [ADR-0013](adr/0013-load-the-shell-lazily-to-keep-the-initial-bundle-in-the-budget.md)
  records the reasons.
- The login page has no header of the shell. It shows the logo and the theme toggle itself.
- [ADR-0010](adr/0010-show-a-login-page-that-asks-for-the-access-code.md) records the reasons.

### Add a page

1. Make the folder `src/app/pages/<page>/` with the component, its template and its spec file.
2. Put the domain code in `src/app/features/<name>/`.
3. Add a lazy route in `app.routes.ts`.
4. When the page has child routes, for example tabs, add `<page>-routes.ts` in the page folder.
5. Add tests in the correct layer. Add a Gherkin feature in `tests/integration/@<name>/` for the user
   flow.

## Browser APIs

The app gets the browser APIs through `DOCUMENT` and `InjectionToken`s. The rule is in
[code-style.md](./code-style.md#angular).

| Token                | Location                     | Gives                                                            |
| -------------------- | ---------------------------- | ---------------------------------------------------------------- |
| `WINDOW`             | `shared/browser-tokens.ts`   | The window of the document. It fails without a window.           |
| `LOCAL_STORAGE`      | `shared/browser-tokens.ts`   | The local storage of `WINDOW`                                    |
| `PREFERS_DARK_QUERY` | `core/theme/theme-tokens.ts` | The media query for the dark color scheme of `WINDOW`            |
| `TABLET_WIDTH_QUERY` | `shared/browser-tokens.ts`   | The media query for a window with at least the width of a tablet |

- Make a new token from `WINDOW`. Do not read `defaultView` again.
- Each service keeps its own key in `LOCAL_STORAGE`.
- Unit tests replace the tokens with fakes: `src/testing/fake-storage.ts` and
  `src/testing/fake-media-query.ts`.

## Theme and styling

- The theme variables for light and dark are in `src/styles.css`.
- `ThemeSettings` adds or removes the `dark` class on `<html>`.
- The user chooses light, dark or system in the theme toggle in the shell.
- The app stores the choice in `localStorage`.
- An inline script in `src/index.html` applies the stored theme before Angular starts.

## Tests

The project has three test layers.

| Layer       | File pattern               | Location                     | Runs in                           | Command                 |
| ----------- | -------------------------- | ---------------------------- | --------------------------------- | ----------------------- |
| Unit        | `*.spec.ts`                | next to the file under test  | Vitest and jsdom                  | `pnpm test:unit`        |
| Integration | `*.feature` + `*.steps.ts` | `tests/integration/@<area>/` | Playwright BDD, API with fixtures | `pnpm test:integration` |
| E2E         | `*.feature` + `*.steps.ts` | `tests/e2e/@<area>/`         | Playwright BDD, real server       | `pnpm test:e2e`         |

### Unit tests and coverage

- The setup file is `src/testing/setup-unit.ts`. The Vitest configuration is
  `vitest.unit.config.mts`.
- `pnpm test:coverage` runs the unit tests with coverage. Then `scripts/coverage-check.mjs` checks
  the report.
- The script fails when the coverage is below 100%.
- The script also fails when a file in `src/app` is not loaded by a test.
- The report is in `coverage/index.html`.
- The coverage rule is in [testing.md](./testing.md#coverage).

### Integration and e2e tests

- `playwright.config.ts` has a project for each layer. Both layers share the fixtures and the steps.
- `pnpm test:integration` and `pnpm test:e2e` run `bddgen` and then `playwright test` for one
  layer.
- `bddgen` writes the generated specs to `.features-gen/`. Git ignores this folder.
- `pnpm features:check` checks the feature files and the unused steps. It does not run the
  scenarios. CI runs it in the quality job.
- The scenarios run against the production build. The build uses the base href `/pages/`.
- `scripts/serve-pages.mjs` serves the build like GitHub Pages. An unknown URL gives `index.html`
  with status 404.
- The integration scenarios run in Chromium on your computer. CI runs them in Chromium, Firefox and
  WebKit on each pull request.
- The e2e scenarios run in Chromium, on your computer and after each merge to `main`. They do not
  run on pull requests, because each run calls the Claude API.
- Both layers run with reduced motion. axe then does not measure the contrast of a card that still
  fades in. No test checks the motion, so check a change of the motion by hand.
- The e2e scenarios read the access code of the server from `VOILA_ACCESS_CODE`. The workflow
  "E2E" gets it from the GitHub secret with the same name.
- The server must allow the origin `http://localhost:4300` in `CORS_ALLOWED_ORIGINS`.
- The rules for both layers are in [`tests/CLAUDE.md`](../tests/CLAUDE.md).

## Git hooks

`pnpm install` installs the Git hooks with Husky.

| Hook       | Action                                                                             |
| ---------- | ---------------------------------------------------------------------------------- |
| pre-commit | Stops a commit on `main`. lint-staged runs ESLint and Prettier on the staged files |
| commit-msg | commitlint checks the Conventional Commits format                                  |
| pre-push   | `pnpm typecheck` and `pnpm test:unit`                                              |

## Delivery

| Topic         | Behaviour                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Workflows     | The workflows are in `.github/workflows`.                                                                                |
| PR checks     | The workflow "PR checks" checks the PR title, `Closes #<issue>` and an ADR for each new dependency.                      |
| Deployment    | After CI and the e2e scenarios pass on `main`, the deploy workflow publishes a release to `gh-pages`.                    |
| E2E           | The deploy workflow calls the workflow "E2E" on the commit that CI tested. You can also start it.                        |
| PR previews   | Each pull request gets a preview at `<pages-url>/pr-preview/pr-<number>/`.                                               |
| Base href     | CI calculates the base href from the repository name with `scripts/pages-base-href.mjs`.                                 |
| Deep links    | The build copies `index.html` to `404.html`.                                                                             |
| Releases      | release-please keeps a Release PR open. Merge it after each slice. The merge makes a release, and the release goes live. |
| Dependencies  | The weekly updates of Dependabot are paused in `.github/dependabot.yml`. Nothing merges automatically.                   |
| Repo settings | `scripts/setup-repo.sh` applies the GitHub settings one time for each new repository.                                    |

The deploy workflow publishes a commit only when the commit has a version tag. release-please makes
the tag after the merge of the Release PR. Each other merge waits for the next release.
[ADR-0016](adr/0016-deploy-to-github-pages-only-after-a-release.md) records the reasons.

## Change the architecture

1. Write an RFC first when the change needs discussion (`pnpm rfc:new "Title"`).
2. Record the decision in an ADR (`pnpm adr:new "Title"`).
3. Set the final status of the ADR before the merge. `pnpm adr:check` fails in CI on `proposed`.
4. Update this page in the same pull request.

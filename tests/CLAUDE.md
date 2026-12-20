# Integration and e2e rules (Playwright BDD and Gherkin)

Each integration test and each e2e test is a Gherkin scenario.
[playwright-bdd](https://vitalets.github.io/playwright-bdd) runs the scenarios. Do not write plain
Playwright specs.

The commands, the build and the browsers are in
[docs/architecture.md](../docs/architecture.md#integration-and-e2e-tests).

## Two layers

| Layer       | Folder               | API                                        | Scope                                         |
| ----------- | -------------------- | ------------------------------------------ | --------------------------------------------- |
| Integration | `tests/integration/` | Fixed answers with `page.route`            | Each acceptance criterion and each edge case  |
| E2E         | `tests/e2e/`         | The real `voila-server` and the Claude API | The main flow of each feature, in a user flow |

- Write each acceptance criterion of an issue as an integration scenario.
- Write an e2e scenario only for the main flow of a feature. An e2e run calls the Claude API, so
  each scenario costs money and time.
- An e2e scenario follows a real user flow. It can check the main flows of several features, for
  example two questions in a row.
- Do not write an e2e scenario for behaviour that does not use the API.
- An integration scenario sets the answer of each API call that it needs in a `Given` step.

## Layout

```
tests/
├── fixtures.ts                 custom fixtures (expectAccessible) and Given, When, Then
├── steps-check.config.ts       config for the unused-steps check of `pnpm features:check`
├── integration/
│   ├── shared.steps.ts         steps that more than one feature uses
│   └── @<area>/
│       ├── <area>.feature
│       └── <area>.steps.ts     optional: steps of this feature
└── e2e/
    └── @<area>/
        ├── <area>.feature
        └── <area>.steps.ts     optional: steps that only the e2e scenarios use
```

- Make one `@<area>` folder for each feature in each layer.
- playwright-bdd tags each scenario in the folder with `@<area>`. Run one area with
  `pnpm test:integration --grep @<area>`.
- Both layers load all step files. An e2e scenario uses the steps of the integration layer.
- Put a new step next to its feature. Move the step to `shared.steps.ts` when a second feature
  uses it.
- Put a step in `tests/e2e/` only when the e2e scenarios need it and the integration scenarios
  do not.
- Do not import a step file. playwright-bdd loads each step file through the glob in
  `playwright.config.ts`.
- Put custom fixtures only in `fixtures.ts`.
- Import `Given`, `When`, `Then` and `expect` from `fixtures.ts`. Do not import them from
  `@playwright/test` or `playwright-bdd`.
- Write function-style steps. Do not write decorator steps or class steps.
- Name the files `<area>.feature` and `<area>.steps.ts`.

ESLint checks the imports and the function-style steps. `pnpm features:check` checks the file names
in `tests/integration` and `tests/e2e`.

## Features

- Write the Gherkin in English. Follow the
  [writing rules](../CONTRIBUTING.md#writing-rules).
- Quote the Dutch UI text exactly, for example `When I choose the "Donker" theme`.
- Write one behaviour in each integration scenario. An e2e scenario can be a longer user flow.
- Start each scenario with a `Given` that sets the start state, for example
  `Given I open the dashboard`.
- Write one case in each scenario. Do not use `Scenario Outline` or `Examples`.
- Write steps from the point of view of the user ("I choose the "Donker" theme"). Do not write steps
  about the DOM.
- Use an existing step before you add a new step. Look in `shared.steps.ts` and in the steps of
  the feature first.
- The Cucumber VS Code extension completes step text and shows undefined steps.
- End each scenario with `Then the page has no accessibility violations`. Each scenario opens a
  page. This step runs axe. It fails on serious or critical WCAG 2.1 AA violations.
- Make each scenario independent. Do not share state between scenarios. Do not rely on the order.

`pnpm features:check` checks the first step and the last step of each scenario. It also checks
`Scenario Outline` and `Examples`, and it fails on a step that no scenario of either layer uses.

## Steps

- Find elements in the order of
  [Find elements](../docs/testing.md#find-elements). An example is
  `page.getByRole('button', { name: 'Inloggen' })`.
- `page.locator('html')` is the only exception to the rule against CSS selectors. The `<html>`
  element has no role. The theme steps use it to check the `dark` class.
- Do not use fixed waits (`waitForTimeout`). Use web-first assertions (`await expect(...)`).
- Await each Playwright action and each web-first assertion. A missing `await` makes a test flaky.
- Set the color scheme with `page.emulateMedia({ colorScheme })`. Do not rely on the operating
  system.
- Use Cucumber expressions (`{string}`, `{word}`, `{int}`) for parameters. Give the parameters a
  type in the step function.
- Test user flows. Do not test details that the unit tests already cover.

ESLint checks the CSS selectors, the fixed waits, a missing `await`, the Cucumber expressions and
the types of the parameters. `eslint-plugin-playwright` checks the Playwright calls with its
`flat/recommended` configuration. Its rule `no-standalone-expect` is off, because a step of
playwright-bdd is not a `test()` block. Its rule `no-raw-locators` allows only `html`.

# E2E rules (Playwright BDD and Gherkin)

Each e2e test is a Gherkin scenario. [playwright-bdd](https://vitalets.github.io/playwright-bdd)
runs the scenarios. Do not write plain Playwright specs.

The commands, the build and the browsers of the e2e tests are in
[docs/architecture.md](../docs/architecture.md#e2e-tests).

## Layout

```
e2e/
├── fixtures.ts                 custom fixtures (expectAccessible) and Given, When, Then
└── features/
    ├── shared.steps.ts         steps that more than one feature uses
    └── @<area>/
        ├── <area>.feature
        └── <area>.steps.ts     optional: steps that only this feature uses
```

- Make one `@<area>` folder for each feature.
- playwright-bdd tags each scenario in the folder with `@<area>`. Run one area with
  `pnpm e2e --grep @<area>`.
- The step files in an `@<area>` folder apply only to the scenarios in that folder.
- Put a new step next to its feature. Move the step to `shared.steps.ts` when a second feature
  uses it.
- Do not import a step file. playwright-bdd loads each step file through the glob in
  `playwright.config.ts`.
- Put custom fixtures only in `fixtures.ts`.
- Import `Given`, `When`, `Then` and `expect` from `fixtures.ts`. Do not import them from
  `@playwright/test` or `playwright-bdd`.
- Write function-style steps. Do not write decorator steps or class steps.
- Name the files `<area>.feature` and `<area>.steps.ts`.

ESLint checks the imports in `e2e/features` and the function-style steps. `pnpm e2e:check` checks
the file names in `e2e/features`.

## Features

- Write the Gherkin in English. Follow the
  [writing rules](../CONTRIBUTING.md#writing-rules).
- Write one behaviour in each scenario.
- Start each scenario with a `Given` that sets the start state, for example
  `Given I open the home page`.
- Write one case in each scenario. Do not use `Scenario Outline` or `Examples`.
- Write steps from the point of view of the user ("I choose the "Dark" theme"). Do not write steps
  about the DOM.
- Use an existing step before you add a new step. Look in `shared.steps.ts` and in the steps of
  the feature first.
- The Cucumber VS Code extension completes step text and shows undefined steps.
- End each scenario with `Then the page has no accessibility violations`. Each scenario opens a
  page. This step runs axe. It fails on serious or critical WCAG 2.1 AA violations.
- Make each scenario independent. Do not share state between scenarios. Do not rely on the order.

`pnpm e2e:check` checks the first step and the last step of each scenario. It also checks
`Scenario Outline` and `Examples`, and it fails on a step that no scenario uses.

## Steps

- Find elements in the order of
  [Find elements](../docs/testing.md#find-elements). An example is
  `page.getByRole('button', { name: 'Save' })`.
- `page.locator('html')` is the only exception to the rule against CSS selectors. The `<html>`
  element has no role. The theme steps use it to check the `dark` class.
- Do not use fixed waits (`waitForTimeout`). Use web-first assertions (`await expect(...)`).
- Await each Playwright action and each web-first assertion. A missing `await` makes a test flaky.
- Set the color scheme with `page.emulateMedia({ colorScheme })`. Do not rely on the operating
  system.
- Use Cucumber expressions (`{string}`, `{word}`, `{int}`) for parameters. Give the parameters a
  type in the step function.
- Test user flows. Do not test details that unit or integration tests already cover.

ESLint checks the CSS selectors, the fixed waits, a missing `await`, the Cucumber expressions and
the types of the parameters. `eslint-plugin-playwright` checks the Playwright calls. See
[ADR-0001](../docs/adr/0001-use-eslint-plugins-for-playwright-and-testing-library.md).

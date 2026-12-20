# Testing

This file contains the rules for the unit, integration and e2e tests. The setup of the test
layers is in [architecture.md](architecture.md#tests). The Gherkin rules of the integration and e2e
tests are in [tests/CLAUDE.md](../tests/CLAUDE.md).

## Contents

- [Tests](#tests)
- [Find elements](#find-elements)
- [Test layout](#test-layout)
- [Coverage](#coverage)

## Tests

| Layer       | Use it for                                                                      |
| ----------- | ------------------------------------------------------------------------------- |
| Unit        | Logic, services and components, with fake dependencies. The 100% coverage       |
| Integration | Each acceptance criterion and each edge case in the built app, with a fixed API |
| E2E         | The main flow of each feature in the built app, with the real server            |

The file patterns, the locations and the commands of the layers are in
[architecture.md](architecture.md#tests).

The layers differ in where the test runs, not in how many parts it renders.

- A unit test runs in Vitest and jsdom. It can render a parent with its real children and the real
  state service.
- An integration scenario runs in Playwright against the built app in a real browser.
- Some sources call a unit test with real children an integration test. This project calls it a
  unit test.

- Put each test in the cheapest layer that can prove the behaviour.
- Write the acceptance criteria of the issue as integration scenarios. See
  [Planning](../CONTRIBUTING.md#planning).
- Test the edge cases of a user flow in the integration layer. Examples are an error of the API,
  an empty answer and a slow answer.
- Test the logic and the branches of the code in the unit layer.
- An integration scenario can test a flow that a unit test also tests. The coverage counts only
  the unit layer.
- Check the main flow of each feature in an e2e scenario. An e2e run calls the Claude API, so it
  costs money and time.
- An e2e scenario follows a real user flow. One scenario can check several features.
- Do not write an e2e scenario for behaviour that does not use the API.
- A page spec tests the heading of a page outside the shell. The shell spec tests the heading of a
  page in the shell. A page spec checks one visible sign of each feature component. It does not test the behaviour of a feature. The spec of the feature tests that.
- Name a test double after its role. A fake gives working behaviour or fixed values:
  `fakeStorage`. A spy or a mock checks calls: `consoleErrorSpy`. ESLint checks the names of the
  `vi.fn()` and `vi.spyOn()` doubles.
- Find elements in the order of [Find elements](#find-elements). Do not use CSS selectors.
- Follow the Gherkin rules in [tests/CLAUDE.md](../tests/CLAUDE.md).

## Find elements

Find each element the way a user finds it. Use the first query in this table that works. Testing
Library and Playwright recommend the same order.

| Order | Testing Library (unit)       | Playwright (integration, e2e) | Use it for                            |
| ----- | ---------------------------- | ----------------------------- | ------------------------------------- |
| 1     | `getByRole`                  | `getByRole`                   | Each element with a role and a name   |
| 2     | `getByLabelText`             | `getByLabel`                  | A form field                          |
| 3     | `getByPlaceholderText`       | `getByPlaceholder`            | A form field without a label          |
| 4     | `getByText`                  | `getByText`                   | Text that has no role                 |
| 5     | `getByAltText`, `getByTitle` | `getByAltText`, `getByTitle`  | An image or an element with a `title` |
| 6     | `getByTestId`                | `getByTestId`                 | Only when no query above works        |

- A query by role also checks accessibility. When a screen reader cannot find an element, the
  test also fails.
- A test ID adds markup that only tests use. A test ID also passes when the element is not
  accessible.
- When a test needs a test ID, first try to make the element accessible.
- Review checks this order. ESLint cannot check it, because a test ID is correct in some cases.
- ESLint blocks `querySelector` and `querySelectorAll` in the unit tests.
- `eslint-plugin-testing-library` (`flat/angular`) also checks the `screen` queries, the async
  queries and the access to DOM nodes. Its rule `no-node-access` reports only in files that import
  Testing Library, so the local selector for `querySelector` stays.

Sources: the
[Testing Library query priority](https://testing-library.com/docs/queries/about#priority) and the
[Playwright best practices](https://playwright.dev/docs/best-practices#use-locators).

## Test layout

Unit tests use the arrange-act-assert layout:

- Each test name starts with "should":
  `it('should show the moon icon while the dark theme is active')`.
- Each test has an arrange block, an act block and an assert block.
- Put one empty line between the blocks. Do not label the blocks with comments.
- Catch an HTTP request with `expectOne` in the act block. Check the request in the assert block.
- Do not call `expectOne` in an `expect`.
- `expectOne` fails when no request matches, as `getByRole` does. The test uses it only to find the
  request.
- Write one case in each `it`. Do not use `it.each`, `test.each` or `describe.each`.
- Put related cases in one `describe`.
- Give the top-level `describe` the name of the code under test: `ThemeSettings`,
  `errorInterceptor`.
- Name a nested `describe` after a behaviour, not after a method: `Stored preference`, not
  `setPreference`. A test checks what the user sees, so a rename of a method does not change it.
- Start the name of a nested `describe` with a capital letter: `Stored preference`, not
  `stored preference`.
- Put one empty line between tests.
- Do not restore spies in a test. Vitest restores each `vi.spyOn()` spy after each test.

Each test file has this order:

1. The imports.
2. The shared constants.
3. The `describe` blocks.
4. The helper functions.

- Write a helper as a function declaration (`function name() {}`). Do not write it as an arrow
  function or a class.
- Do not put a helper in a `describe`.
- A `const` that only one `describe` uses can stay in that `describe`.

```ts
it('should apply and store an explicit preference', () => {
  const { fakeStorage } = provideFakes({ isSystemDark: true });
  const themeSettings = createThemeSettings();

  themeSettings.setPreference('light');
  TestBed.tick();

  expect(themeSettings.resolvedTheme()).toBe('light');
  expect(fakeStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
});
```

ESLint checks the test names, the capital letter of a nested `describe`, `.each`, the block labels,
the empty lines around tests and before the assert block, the restore of spies and the order in the
file. Review checks the empty line between arrange and act and the place of `expectOne`.

## Coverage

The coverage rule is based on [TMAP](https://www.tmap.net): code that is not worth a test must not
be in the project.

- The unit tests cover 100% of the own code. The integration and e2e scenarios do not count.
- The 100% applies to statements, branches, functions and lines.
- A test loads each file in `src/app`.
- `pnpm test:coverage` fails below 100%. CI runs the same check.
- When the report shows untested own code, add a test or remove the code.
- When you cannot test code, change its design or remove it.
- The report does not include type files, `src/main.ts`, `libs/ui`, `src/testing` and test
  files.

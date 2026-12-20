---
status: accepted
date: 2026-12-19
decision-makers: Project owner
---

# Use ESLint plugins for Playwright and Testing Library

## Context and Problem Statement

The project checks its test rules with local ESLint selectors (`no-restricted-syntax`). These
selectors cannot find a Playwright call without `await`. Such a call makes an e2e test flaky. The
rules for Testing Library (async queries, `screen` queries, no access to DOM nodes) are only in
docs/testing.md, and review checks them. See issue #32.

## Decision Drivers

- A tool finds each violation. Review can miss a violation.
- The checks run in `pnpm lint`, in the editor and in the lint hook of Claude Code.
- Each new dependency needs the approval of the project owner.

## Considered Options

- `eslint-plugin-playwright` and `eslint-plugin-testing-library`
- Only the local selectors

## Decision Outcome

Chosen option: "`eslint-plugin-playwright` and `eslint-plugin-testing-library`", because the
plugins find a missing `await` and more of the rules for finding elements. The project owner
approved both packages.

The configuration:

| Files              | Plugin configuration                                                           |
| ------------------ | ------------------------------------------------------------------------------ |
| `e2e/**/*.ts`      | `eslint-plugin-playwright` with `flat/recommended`. Each rule gives an error.  |
| `src/**/*.spec.ts` | `eslint-plugin-testing-library` with `flat/angular`. Each rule gives an error. |

- `no-raw-locators` allows only `html`. The `<html>` element has no role.
- `no-standalone-expect` is off. A step of playwright-bdd is not a `test()` block, so the rule
  reports each assertion in a step.
- The plugin rules replace the local selectors for `waitForTimeout` and the CSS locators.
- The local selector for `querySelector` stays. `no-node-access` reports only in files that import
  Testing Library.

### Consequences

- Good, because ESLint finds a missing `await` on a Playwright call.
- Good, because ESLint checks the async queries and the access to DOM nodes in the unit and
  integration tests.
- Good, because the e2e configuration has fewer local selectors.
- Bad, because the project has two more dev dependencies. Dependabot updates them in the group
  `lint-and-format`.

## Pros and Cons of the Options

### `eslint-plugin-playwright` and `eslint-plugin-testing-library`

- Good, because the maintainers of the plugins follow the changes in Playwright and Testing
  Library.
- Good, because both plugins support ESLint 10.
- Bad, because the setting `globalAliases` for `Given`, `When` and `Then` does not work for steps.
  `expect-expect` then reports each step without an assertion. One rule is off for this reason.

### Only the local selectors

- Good, because the project has no new dependency.
- Bad, because a selector cannot find a missing `await`.
- Bad, because each new check needs a new selector.

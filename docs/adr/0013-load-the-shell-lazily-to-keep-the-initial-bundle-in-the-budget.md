---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Load the shell lazily to keep the initial bundle in the budget

## Context and Problem Statement

The production build warns when the initial bundle is larger than 500 kB. After the spotlight of
the shell, the initial bundle is 508 kB. `app.routes.ts` loads the shell with `component: Shell`,
so the shell and its dependencies are part of the initial bundle. How do we keep the initial bundle
in the budget while the shell grows?

## Decision Drivers

- The first page must load fast, also on a slow mobile connection.
- The shell can grow. For example, a sidebar adds more Spartan components to it.
- The budget warning must keep its value. A warning on each build hides a new problem.
- The ESLint rule for `app.routes.ts` allows a lazy import only from `pages/`.

## Considered Options

- Load the shell lazily with `loadComponent`
- Raise the warning budget to 600 kB
- Keep the setup and accept the warning

## Decision Outcome

Chosen option: "Load the shell lazily with `loadComponent`", because it makes the initial bundle
smaller, and the budget then stays a useful signal.

- The layout route in `app.routes.ts` loads `core/shell/shell` with `loadComponent`.
- The ESLint rule `no-restricted-syntax` for `app.routes.ts` allows a lazy import from `pages/`
  and of `core/shell/shell`. The rule blocks a lazy import from each other folder.
- The budget stays at 500 kB.

| Bundle        | Before | After  |
| ------------- | ------ | ------ |
| Initial (raw) | 508 kB | 438 kB |
| Transfer      | 127 kB | 112 kB |

The shell, the theme toggle, the helm dropdown menu and `@angular/cdk/menu` move to lazy chunks.
The login page and the shell share these chunks.

### Consequences

- Good, because the initial bundle is 70 kB smaller.
- Good, because the shell can grow without a change to the initial bundle.
- Good, because the login page does not load the shell.
- Bad, because the browser loads one more chunk before it shows the shell. The chunk of the shell is
  about 3 kB.
- Bad, because the rule for `app.routes.ts` has one exception that is not a page.
- Bad, because `provideSpartanHlm()` in `app.config.ts` keeps a part of `@angular/cdk/overlay` in
  the initial bundle. That code is in `libs/ui` (ADR-0001).

## Pros and Cons of the Options

### Load the shell lazily with `loadComponent`

- Good, because the initial bundle contains only the code that each page needs.
- Good, because the user sees no change.
- Bad, because the ESLint rule needs an exception.

### Raise the warning budget to 600 kB

- Good, because it needs no change to the code.
- Bad, because the shell then makes the initial bundle larger each time it grows.
- Bad, because it moves the limit, not the cause.

### Keep the setup and accept the warning

- Good, because it needs no work.
- Bad, because each build shows the warning. A new warning then does not get attention.

---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Do not review or unit test the Spartan code in libs/ui

## Context and Problem Statement

The Spartan CLI generates the helm components into `libs/ui`. The code is then part of the
repository, but the project did not write it. The app code has strict rules: a review of each line
and 100% unit coverage. Must these rules also apply to the code in `libs/ui`?

## Decision Drivers

- In a larger organisation, a design system supplies the UI components. That team reviews, tests
  and documents the components. The app team does not.
- The Spartan maintainers already test the helm components and the brain primitives.
- The coverage rule says that code that is not worth a test must not be in the project.
- A review of generated code takes time and finds few problems that the app team can fix.
- The app must stay accessible, also in the parts that come from `libs/ui`.

## Considered Options

- Treat `libs/ui` as the code of an external design system: no review and no unit tests
- Apply the app rules to `libs/ui`: a full review and 100% unit coverage
- Wrap each helm component in `shared/` and test only the wrappers

## Decision Outcome

Chosen option: "Treat `libs/ui` as the code of an external design system", because the project
uses the components like a package from a design system. The checks then go to how the app uses
the components, not to their source code.

The rules are in [code-style.md](../code-style.md#spartan-and-styling) and
[testing.md](../testing.md#coverage).

### Consequences

- Good, because the review and the tests focus on the code that the project writes.
- Good, because a new Spartan component needs no extra tests before the app can use it.
- Good, because the checks on the rendered components stay: axe, the integration scenarios and the
  unit specs of the app components that use them.
- Good, because a design system can replace `libs/ui` later. Then the design system reviews, tests
  and documents the components.
- Bad, because a bug in `libs/ui` that the app does not show in a scenario can stay unseen.
- Bad, because a change to `libs/ui` gets no review. Change the code there only on purpose, and keep
  the Spartan conventions.
- Bad, because the 100% coverage does not include all code in the repository. The coverage
  configuration excludes `libs/`.

### Confirmation

- The Vitest coverage configuration excludes `libs/**`.
- ESLint uses relaxed rules for `libs/ui`, so the Spartan conventions stay valid there.
- ESLint blocks an import path into `libs/ui`. The app imports a helm component as
  `@spartan-ng/helm/<name>`, like a package.
- `pnpm typecheck` still checks the types of `libs/ui`.

## Pros and Cons of the Options

### Treat `libs/ui` as the code of an external design system

- Good, because the project uses the same model as a team that gets its components from a design
  system.
- Good, because the review time goes to the domain code and the UI code of the app.
- Bad, because the project trusts the Spartan maintainers for the quality of the components.

### Apply the app rules to `libs/ui`

- Good, because the 100% coverage then includes all code in the repository.
- Bad, because the project tests code that Spartan already tests.
- Bad, because the generated code does not follow the app rules. The project must then change it
  or add exceptions for each rule.
- Bad, because each new Spartan component needs a full set of tests first.

### Wrap each helm component in `shared/` and test only the wrappers

- Good, because the app depends on its own API, not on the API of Spartan.
- Bad, because each component needs an extra layer of code without its own behaviour.
- Bad, because the wrappers must copy each input and output of the helm components.

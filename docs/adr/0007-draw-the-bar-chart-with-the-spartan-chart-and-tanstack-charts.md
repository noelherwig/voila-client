---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Draw the bar chart with the Spartan chart and TanStack Charts

## Context and Problem Statement

The app shows the late count of each group in a bar chart. The group with the most late orders is
at the top. The brief asks that a client sees at a glance which branch is at the top. Spartan has a
chart component. It wraps `@tanstack/angular-charts` and `@tanstack/charts`. These are new
dependencies. How does the app draw the chart?

## Decision Drivers

- The project rules prefer a Spartan component to own markup.
- The chart must pass axe and be usable with a screen reader.
- The chart must use the theme tokens in light and dark mode.
- Later slices add the percentage, the order count and other groupings.

## Considered Options

- The Spartan chart with `@tanstack/angular-charts` and `@tanstack/charts`
- Own markup with Tailwind CSS, without a library

## Decision Outcome

Chosen option: "The Spartan chart with `@tanstack/angular-charts` and `@tanstack/charts`", because
it is the Spartan component for charts and it uses the Spartan theme tokens. The project owner
approved the two dependencies.

- `pnpm ng g @spartan-ng/cli:ui chart` adds the helm code in `libs/ui/chart` and both packages at
  version 0.16.0.
- `LateOrderChart` draws horizontal bars (`barX`) with the label of each count (`text`).
- The SVG has the role `img` and the caption as its accessible name.
- The bars have no accessible names. A visually hidden table with the same groups is the text
  alternative. The integration scenarios read that table.

### Consequences

- Good, because the chart follows the light and the dark theme without extra code.
- Good, because the chart has axes, a grid and a keyboard focus for the points.
- Bad, because the app has two new dependencies. The library is in the lazy chunk of the
  dashboard, so the initial bundle stays below the budget.
- Bad, because version 0.16.0 is older than the current version 1.5.1 of `@tanstack/charts`. Its
  README calls `@tanstack/angular-charts` a compatibility package. A later upgrade replaces it with
  `@tanstack/charts/angular`.
- Bad, because the table and the chart show the same data twice in the DOM.

## Pros and Cons of the Options

### The Spartan chart with `@tanstack/angular-charts` and `@tanstack/charts`

- Good, because Spartan generates and styles it.
- Good, because later slices can add marks, for example a second value.
- Bad, because the bars need a text alternative.

### Own markup with Tailwind CSS, without a library

- Good, because it adds no dependency.
- Good, because each bar is a list item with an accessible name.
- Bad, because the app then builds axes, labels and the layout itself.

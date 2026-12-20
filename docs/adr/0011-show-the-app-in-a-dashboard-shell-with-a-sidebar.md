---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Show the app in a dashboard shell with a sidebar

## Context and Problem Statement

The shell was a narrow header above the page content (#60). The header held the logo, the button
"Uitloggen" and the theme toggle. The layout did not look like a dashboard, and it had no place for
a menu. The not-found page was inside the shell, so a visitor without an access code saw the app
around a 404.

## Decision Drivers

- The app must look like a dashboard for the demo.
- The layout needs a place for a menu, also when the app gets more pages.
- A visitor without an access code must not see the menu of the app.
- The project uses Spartan components when one exists.

## Considered Options

- The Spartan sidebar, in the layout of the Spartan example "Dashboard"
- The current header with a menu in it
- Own markup for a sidebar

## Decision Outcome

Chosen option: "The Spartan sidebar, in the layout of the Spartan example "Dashboard"", because
Spartan gives the collapse, the sheet on a small screen and the keyboard shortcut.

| Part              | Decision                                                                  |
| ----------------- | ------------------------------------------------------------------------- |
| Sidebar header    | The logo and the tagline "Voor de juiste zet." below the app name         |
| Sidebar content   | One menu item "Dashboard" in a `nav` with the name "Menu"                 |
| Sidebar footer    | The button "Uitloggen" and the theme toggle                               |
| Main header       | The trigger "Menu" and the heading of the page. See ADR-0012.             |
| Large screen      | The trigger hides the full sidebar (`offcanvas`)                          |
| Small screen      | The trigger opens the sidebar as a sheet                                  |
| Collapsed sidebar | The shell makes the sidebar `invisible`, so its links leave the tab order |
| Not-found page    | Outside the shell, with its own logo, theme toggle and spotlight          |
| Skip link         | It moves the focus to `<main>`, which starts with the main header         |

- Spartan moves a collapsed sidebar out of the screen, but its links stay in the tab order. The
  shell adds `invisible` through `sidebarContainerClass`, so no change in `libs/ui` is necessary.
- The sidebar keeps its open or closed state in the cookie `sidebar_state` for seven days.
- The not-found page has no skip link. The skip link scenario now runs on the dashboard.

### Consequences

- Good, because the app has a place for a menu.
- Good, because a visitor without an access code sees no menu on the not-found page.
- Good, because Spartan gives the collapse, the sheet and the shortcut `Ctrl+B`.
- Bad, because the initial bundle grows by about 155 kB, above the warning budget of 500 kB.
- Bad, because the login page and the not-found page have the same header markup.
- Bad, because the integration scenario of the skip link has no deep page until the shell has a
  second page.

## Pros and Cons of the Options

### The Spartan sidebar, in the layout of the Spartan example "Dashboard"

- Good, because it is a tested component with a sheet for a small screen.
- Good, because the reference example shows the full layout.
- Bad, because it adds the sheet, the tooltip and the skeleton to `libs/ui`.

### The current header with a menu in it

- Good, because the bundle stays small.
- Bad, because the header does not look like a dashboard.
- Bad, because the header has little space for more menu items.

### Own markup for a sidebar

- Good, because the markup has only what the app needs.
- Bad, because the project then writes and tests the collapse and the sheet itself.
- Bad, because the code style asks for a Spartan component when one exists.

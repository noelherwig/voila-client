---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Give the heading of a page in the shell in the route data

## Context and Problem Statement

The dashboard shell has a main header with the trigger of the menu and the heading of the page
(ADR-0011). Before, each page showed its own `h1`. The shell must know the heading of the current
page, and the page must not show a second `h1`.

## Decision Drivers

- Each page has exactly one `h1`.
- A page is thin and does not inject or store data.
- The heading changes after each navigation.

## Considered Options

- The route gives the heading in `data.heading`
- The page sends its heading to a shared service
- The heading comes from the route `title`

## Decision Outcome

Chosen option: "The route gives the heading in `data.heading`", because the routes file then shows
the heading of each page, and a page needs no code for it.

- Each route in the shell sets `data: { heading: '…' }` in `app.routes.ts`.
- After each `NavigationEnd`, the shell reads the heading of the deepest active route. It shows the
  heading as the `h1`.
- A route without a heading shows no `h1`.
- A page outside the shell, such as the login page and the not-found page, shows its own `h1`.

### Consequences

- Good, because the routes file shows the heading of each page.
- Good, because a page stays thin.
- Good, because the shell unit spec tests the heading for each navigation.
- Bad, because a page in the shell cannot change its heading at run time.

## Pros and Cons of the Options

### The route gives the heading in `data.heading`

- Good, because the heading is fixed and visible in one file.
- Bad, because `data` has no type. The shell checks that the value is a string.

### The page sends its heading to a shared service

- Good, because a page can change its heading at run time.
- Bad, because each page must inject the service, and a page does not inject.

### The heading comes from the route `title`

- Good, because each route already has a `title`.
- Bad, because the title differs from the heading: "Voilà AI Dashboard" in place of "Dashboard".

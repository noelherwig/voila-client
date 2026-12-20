---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Show a login page that asks for the access code

## Context and Problem Statement

The order analysis board showed the access code form in place of the conversation (#12). At the
first visit, the page did not tell the user what the app does. After the save, the button
"Toegangscode wijzigen" was the most visible element of the work area. Where does the app ask for
the access code (#52)? [ADR-0003](0003-let-the-user-enter-the-access-code-and-keep-it-in-local-storage.md)
stays valid: the app keeps the code in `localStorage`.

## Decision Drivers

- The demo is on 22 December 2026.
- The work area must show only the order analysis.
- The user must know what to do after the server rejects the code.
- No account exists. The page must not show fields without a function.

## Considered Options

- A login page with route guards
- The access code form in the order analysis board
- A dialog for the access code

## Decision Outcome

Chosen option: "A login page with route guards", because it keeps the access code out of the work
area and needs no server change.

- The page `/login` has the layout of the Spartan block "A two-column login form" (login-02).
- The page shows only the field for the access code. It has no email field.
- `accessCodeGuard` opens `/login` in place of the dashboard while no code is saved.
- `loginPageGuard` opens the dashboard in place of `/login` while a code is saved.
- The button "Uitloggen" in the header removes the code and opens `/login`.
- After a 401, `accessCodeInterceptor` removes the code and opens `/login`.
- The shell is a layout route. The login page has no header of the shell.

The right column shows the abstract photo of the block from Unsplash. The Unsplash License allows
this use. `public/login-background.webp` keeps the photo, so the page loads nothing from other
hosts. `mix-blend-multiply` on `bg-muted` makes the photo light or dark with the theme.

### Consequences

- Good, because the dashboard shows only the order analysis.
- Good, because a log out and a new login replace the change of the code. The board needs no
  cancel logic.
- Good, because the login page is the start for a real login later. See the roadmap.
- Bad, because the user loses the selected order file and the question after a 401. A 401 happens
  only after the owner changes the code on the server.
- Bad, because "Inloggen" suggests an account. The explanation on the page names the access code.

## Pros and Cons of the Options

### A login page with route guards

- Good, because each page has one task.
- Good, because the guards keep the dashboard closed without a code.
- Bad, because the board closes after a 401, so its state is lost.

### The access code form in the order analysis board

- Good, because it needs no change.
- Bad, because the form and the change button take the place of the order analysis.

### A dialog for the access code

- Good, because the board stays open after a 401, so the order file and the question stay.
- Bad, because it needs a new Spartan component and more focus logic.
- Bad, because the first visit still shows an empty dashboard behind the dialog.

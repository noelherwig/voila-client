---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Show the orders of the order file with TanStack Table

## Context and Problem Statement

The user selects an order file, but the app does not show its content. The demo file has 112
orders, so a plain table is too long for the dashboard. Spartan shows a data table on
https://spartan.ng/#dashboard. The data table uses the helm `table` and
`@tanstack/angular-table`. How does the app show the orders?

## Decision Drivers

- The project rules prefer a Spartan pattern to own markup.
- The table needs pages now. A second slice adds sorting by a column and a search field.
- The server owns the check of the columns and the calculation. The client must not repeat them.
- The client does not read the order file today. It sends the text to the server.

## Considered Options

- The helm `table` with `@tanstack/angular-table`
- The helm `table` with own code for the pages, the sorting and the search

## Decision Outcome

Chosen option: "The helm `table` with `@tanstack/angular-table`", because it is the Spartan pattern
for a data table, and it gives the pages now and the sorting and the search later. The project
owner approved the dependency.

- The app uses `@tanstack/angular-table` at version 9.3.2.
- A private function in `Conversation` reads the order file. It splits the lines and the commas. It
  does not support quoted fields, because the brief fixes one CSV format. The app has no CSV
  library.
- `Conversation` reads the selected file with an Angular `resource`. It keeps the columns and the
  orders as a `computed`.
- The table shows a Dutch name for each column of the brief, for example "Beloofde leverdatum".
  A different column gets a tidy name: `some_column` becomes "Some column".
- The table shows the dates of `beloofde_leverdatum` and `werkelijke_leverdatum` in Dutch, for
  example "1 sep 2026". A cell that is not a valid date keeps its text.
- The table uses `Intl.DateTimeFormat`, not the `date` pipe. The pipe needs the Dutch locale data
  in the bundle.
- An empty cell shows a muted dash. A screen reader reads "Leeg". The dash does not tell that an
  order is open, because the server owns that calculation.
- `OrderTable` changes only the display. `Conversation` keeps the values of the file.
- The client does not check the columns. The server checks them when the user asks a question.
- The child component `OrderTable` keeps the page state of TanStack Table. `injectTable` must run
  in the component that shows the table.
- `docs/code-style.md` says that a child component has no state. The page state is an exception,
  because it only changes the UI of the table. The orders stay in `Conversation`.

### Consequences

- Good, because the second slice adds the sorting and the search with features of the same
  library.
- Good, because the table shows any CSV file, also a file that the server rejects.
- Bad, because the app has a new dependency. The library adds 30 kB to the lazy chunk of the
  dashboard.
- Bad, because the initial bundle grows by 8 kB, because the app now uses `resource` of Angular.
  The initial bundle stays below the budget of 500 kB: it is 450 kB after ADR-0013.
- Bad, because a quoted field with a comma splits into two cells. The server reads such a file
  correctly, so the table and the answer can differ.
- Bad, because the app reads the file one time for the table and one time for each question.

## Pros and Cons of the Options

### The helm `table` with `@tanstack/angular-table`

- Good, because Spartan documents this combination as its data table.
- Good, because the library is headless, so the markup and the styles stay the helm `table`.
- Bad, because the child component keeps the page state.

### The helm `table` with own code for the pages, the sorting and the search

- Good, because it adds no dependency.
- Bad, because the app then builds and tests the pages, the sorting and the search itself.

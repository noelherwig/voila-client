# pages

One folder for each route target. A page is thin: it sets the layout and the heading, and it shows
feature components. A page has no domain state and no domain logic.

ESLint checks these rules:

- A page can import from its own folder, `features`, `core`, `shared` and `libs/ui`.
- A page cannot import from a different page.
- A page cannot use `inject`, signals or `HttpClient`.
- `app.routes.ts` loads only pages.

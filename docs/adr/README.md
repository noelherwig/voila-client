# Architecture Decision Records

This folder holds the architecture decisions of the project. Each decision is one file in the
[MADR](https://adr.github.io/madr/) format.

- Write an ADR when you make an architectural decision. A new dependency is an architectural
  decision.
- Run `pnpm adr:new "Short title"` to make a new ADR. The script copies `template.md` and adds the
  ADR to the index below.
- Give each ADR one of these statuses: `proposed`, `accepted`, `rejected`, `deprecated` or
  `superseded by ADR-XXXX`.
- Set the final status before you merge the ADR. The merge is the decision. `pnpm adr:check`
  fails in CI when an ADR is `proposed` or has an unknown status. Use an RFC for an open
  proposal.
- Do not change the decision in an accepted ADR. Write a new ADR that supersedes it.
- Start with an [RFC](../rfc/README.md) when a change needs discussion first.

## Index

<!-- adr-index:start -->

- [ADR-0001](./0001-use-eslint-plugins-for-playwright-and-testing-library.md): Use ESLint plugins for Playwright and Testing Library
- [ADR-0002](./0002-keep-the-frontend-and-the-backend-in-separate-repositories.md): Keep the frontend and the backend in separate repositories

<!-- adr-index:end -->

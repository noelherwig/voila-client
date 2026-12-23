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

- [ADR-0001](./0001-do-not-review-or-unit-test-the-spartan-code-in-libs-ui.md): Do not review or unit test the Spartan code in libs/ui
- [ADR-0002](./0002-use-separate-repositories-for-the-client-and-the-server.md): Use separate repositories for the client and the server
- [ADR-0003](./0003-let-the-user-enter-the-access-code-and-keep-it-in-local-storage.md): Let the user enter the access code and keep it in local storage
- [ADR-0004](./0004-show-the-error-of-a-form-field-in-place-of-its-hint.md): Show the error of a form field in place of its hint
- [ADR-0005](./0005-get-the-server-url-from-angular-environment-files.md): Get the server URL from Angular environment files
- [ADR-0006](./0006-keep-the-api-contract-types-in-src-open-api-in-the-shape-of-openapi-typescript.md): Keep the API contract types in src/open-api in the shape of openapi-typescript
- [ADR-0007](./0007-draw-the-bar-chart-with-the-spartan-chart-and-tanstack-charts.md): Draw the bar chart with the Spartan chart and TanStack Charts
- [ADR-0008](./0008-export-short-type-names-from-the-api-contract-file.md): Export short type names from the API contract file
- [ADR-0009](./0009-deploy-main-only-after-the-e2e-scenarios-pass.md): Deploy main only after the e2e scenarios pass
- [ADR-0010](./0010-show-a-login-page-that-asks-for-the-access-code.md): Show a login page that asks for the access code
- [ADR-0013](./0013-load-the-shell-lazily-to-keep-the-initial-bundle-in-the-budget.md): Load the shell lazily to keep the initial bundle in the budget
- [ADR-0014](./0014-show-the-orders-of-the-order-file-with-tanstack-table.md): Show the orders of the order file with TanStack Table
- [ADR-0015](./0015-call-the-live-server-from-each-build.md): Call the live server from each build
- [ADR-0016](./0016-deploy-to-github-pages-only-after-a-release.md): Deploy to GitHub Pages only after a release

<!-- adr-index:end -->

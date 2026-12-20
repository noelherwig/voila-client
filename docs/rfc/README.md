# Requests for Comments

An RFC is a proposal that the team discusses before someone builds it. Examples are a new feature
area, a large refactor or a new dependency with a wide effect. The decisions from an accepted RFC
go into one or more [ADRs](../adr/README.md).

## When to write an RFC

Write an RFC when one of these conditions is true:

- The change has an effect on several features or on the architecture.
- There are several possible solutions, and the best solution is not clear.
- The change adds a dependency, a service or a pattern that other people must use.

A small and clear change does not need an RFC.

## Lifecycle

`Draft → In review → Accepted / Rejected → Implemented`

1. Run `pnpm rfc:new "Short title"`. The script copies `template.md` and adds the RFC to the index
   below.
2. Open a pull request with the status `Draft`.
3. Set the status to `In review` when the RFC is ready for feedback.
4. Discuss the RFC in the pull request.
5. Set the status to `Accepted` or `Rejected` before you merge.
6. For an accepted RFC, write an ADR for each decision. Link the ADRs in the RFC.
7. Set the status to `Implemented` when the work is complete.

## Index

<!-- rfc-index:start -->

- [RFC-0001](./0001-structure-and-screen-layout-of-the-first-milestone.md): Structure and screen layout of the first milestone

<!-- rfc-index:end -->

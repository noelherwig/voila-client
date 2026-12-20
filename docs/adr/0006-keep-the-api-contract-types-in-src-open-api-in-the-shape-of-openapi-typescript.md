---
status: superseded by ADR-0008
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Keep the API contract types in src/open-api in the shape of openapi-typescript

## Context and Problem Statement

The client and the tests need the types of the API contract of voila-server. The old rule put these
types in the API service of the feature. A generator then has no place of its own, and the tests
import from a feature. The roadmap item "Generated contract" later generates the types from an
OpenAPI schema of the server. Where do the types go, and which shape do they have? See
[RFC-0001](../rfc/0001-structure-of-the-first-milestone.md).

## Decision Drivers

- A generated file must replace the hand-written file without changes in other files.
- The file contains only types and imports nothing (RFC-0001).
- The app uses `HttpClient` and its interceptors for each request.
- The tests import the types with `import type`, not from a feature.

## Considered Options

- `src/open-api/voila-server.ts` in the shape of openapi-typescript
- `src/open-api/voila-server.ts` with named types, in the shape of an SDK generator
- The types in the API service of the feature

## Decision Outcome

Chosen option: "`src/open-api/voila-server.ts` in the shape of openapi-typescript", because
openapi-typescript generates only types. An SDK generator such as hey-api, orval or
openapi-generator also generates a runtime client. That client competes with `HttpClient` and the
interceptors.

- The file exports `paths` and `components`, like the output of openapi-typescript. Its header
  tells that a human writes it.
- The path alias is `@open-api/*`.
- ESLint (`eslint-plugin-boundaries`) lets only `feature` import `src/open-api`.
- The API service of the feature makes short aliases, for example
  `type AnsweredQuestion = components['schemas']['AnsweredQuestion']`. The other files of the
  feature import the aliases from the API service.
- The steps in `tests/` import the types with `import type`.
- [code-style.md](../code-style.md#files-in-srcapp) contains the rule.

### Consequences

- Good, because a regeneration overwrites one file. The aliases in the API service stay.
- Good, because the tests and the app use the same types.
- Bad, because the long type paths need aliases in the API service.
- Bad, because the hand-written file can differ from the server. The e2e scenario finds such a
  difference.

## Pros and Cons of the Options

### `src/open-api/voila-server.ts` in the shape of openapi-typescript

- Good, because the generator adds no runtime code.
- Good, because the shape is known and documented.
- Bad, because the types are long: `components['schemas']['Group']`.

### `src/open-api/voila-server.ts` with named types, in the shape of an SDK generator

- Good, because the names are short: `Group`.
- Bad, because the generator of this shape also makes a runtime client that the app does not use.

### The types in the API service of the feature

- Good, because the types are next to the code that uses them.
- Bad, because a generator has no place of its own.
- Bad, because the tests import from a feature.

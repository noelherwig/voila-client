---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Export short type names from the API contract file

## Context and Problem Statement

[ADR-0006](0006-keep-the-api-contract-types-in-src-open-api-in-the-shape-of-openapi-typescript.md)
puts the API contract types in `src/open-api/voila-server.ts`. The API service of each feature
makes short aliases for the long type paths. These aliases take more lines than the API calls of
the service. Where do the short type names go?

## Decision Drivers

- The API service shows its API calls, not type plumbing.
- A generated file must replace the hand-written file without changes in other files.
- The app and the tests use the same short names.

## Considered Options

- Short names in the contract file, in the shape of openapi-typescript with `--root-types`
- Short names in a type file of the feature
- Aliases only for the signature of the API service

## Decision Outcome

Chosen option: "Short names in the contract file", because openapi-typescript generates the same
exports with `--root-types --root-types-no-schema-prefix`. The API service then contains only its
API calls.

- The contract file exports one short name for each schema, for example
  `export type Group = components['schemas']['Group'];`.
- The schema `Answer` is the union of `AnsweredQuestion` and `UnsupportedQuestion`. The 200
  response of `POST /api/ask` uses it. The server names the same schema in its OpenAPI schema.
- The features and the tests import the short names from `@open-api/voila-server`.
- This ADR supersedes ADR-0006 only for the place of the short names. The other decisions of
  ADR-0006 stay.
- [code-style.md](../code-style.md#files-in-srcapp) contains the rule.

### Consequences

- Good, because the API service is short and shows only its API calls.
- Good, because each file imports a contract type from one place.
- Good, because the generator makes the same exports. A regeneration changes no other file.
- Bad, because the generator needs the two flags. The roadmap item "Generated contract" must use
  them.
- Bad, because the server must name the schema `Answer` in its OpenAPI schema.

## Pros and Cons of the Options

### Short names in the contract file, in the shape of openapi-typescript with `--root-types`

- Good, because the shape is an option of the generator.
- Good, because the API service contains no type aliases.
- Bad, because a response union needs its own schema, for example `Answer`.

### Short names in a type file of the feature

- Good, because the API service contains no type aliases.
- Bad, because the aliases still exist in one more file.
- Bad, because the tests import from a feature or keep the long paths.

### Aliases only for the signature of the API service

- Good, because the change is small.
- Bad, because the long paths come back in the chart, the specs and the steps.

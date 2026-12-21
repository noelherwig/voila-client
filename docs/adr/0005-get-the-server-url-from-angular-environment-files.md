---
status: superseded by ADR-0015
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Get the server URL from Angular environment files

## Context and Problem Statement

The client calls `POST /api/ask` on voila-server. The server runs on Render, and on the computer of
the developer during development. The client is a static site on GitHub Pages. How does the client
get the URL of the server? See [RFC-0001](../rfc/0001-structure-of-the-first-milestone.md).

## Decision Drivers

- The case has a fixed time limit. The demo is on 22 December 2026.
- The URL of the server is not a secret. Each visitor can see it in the network requests.
- `pnpm start` must call the local server. The production build must call the server on Render.
- The unit tests must not depend on the URL.
- The integration scenarios replace the API with fixed answers, independent of the URL.

## Considered Options

- Angular environment files and an `InjectionToken`
- A runtime file `config.json` that the app loads before it starts
- A GitHub Actions variable in the build with `--define`

## Decision Outcome

Chosen option: "Angular environment files and an `InjectionToken`", because it is the convention of
the Angular CLI and it needs no extra request or CI variable.

- `src/environments/environment.ts` contains the URL of the server on Render.
- `src/environments/environment.development.ts` contains `http://localhost:8000`. The development
  build replaces the first file with it (`fileReplacements` in `angular.json`).
- `SERVER_URL` in `core/http/server-url.ts` gives the URL. Its factory reads the environment file.
  The unit tests replace the token.
- ESLint (`eslint-plugin-boundaries`) lets only `core` import `src/environments`.

### Consequences

- Good, because the URL is in the repository. Review sees each change.
- Good, because a PR preview and the e2e scenarios use the same production build as the
  deployment.
- Bad, because a new server URL needs a new build and a deployment.
- Bad, because each origin of the client must be in `CORS_ALLOWED_ORIGINS` of the server. The e2e
  build runs on `http://localhost:4300`.

## Pros and Cons of the Options

### Angular environment files and an `InjectionToken`

- Good, because the Angular CLI documents it.
- Good, because the token makes the URL easy to replace in a test.
- Bad, because the URL is fixed in each build.

### A runtime file `config.json` that the app loads before it starts

- Good, because a new URL needs no new build.
- Bad, because the app makes one more request before it starts.
- Bad, because each test layer must serve or replace the file.

### A GitHub Actions variable in the build with `--define`

- Good, because the URL is not in the code.
- Bad, because local development and each test build also need the variable.
- Bad, because review does not see a change of the URL.

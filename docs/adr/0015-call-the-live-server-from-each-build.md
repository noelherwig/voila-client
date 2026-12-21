---
status: accepted
date: 2026-12-21
decision-makers: N.M.G. Herwig
---

# Call the live server from each build

## Context and Problem Statement

[ADR-0005](0005-get-the-server-url-from-angular-environment-files.md) lets `pnpm start` call a
server on the computer of the developer. The repository of the server is private, so a reviewer
cannot start that server. `pnpm start` then gives no answer to a question. Which server does each
build call?

## Decision Drivers

- A reviewer must be able to run the app on their own computer.
- The code of the server stays private.
- The demo uses only the live server.
- The setup must be simple: one command and no settings.

## Considered Options

- The live server in each build
- The live server in a separate script for the production build
- The local server in `pnpm start`, as in ADR-0005

## Decision Outcome

Chosen option: "The live server in each build", because `pnpm start` then works for each person with
the access code.

- `src/environments/environment.ts` contains the URL of the server on Render. The development build
  has no file of its own.
- `SERVER_URL` in `core/http/server-url.ts` gives the URL. Its factory reads the environment file.
  The unit tests replace the token.
- ESLint (`eslint-plugin-boundaries`) lets only `core` import `src/environments`.
- The server allows the origin `http://localhost:4200` in `CORS_ALLOWED_ORIGINS`.

### Consequences

- Good, because a reviewer needs only `pnpm install`, `pnpm start` and the access code.
- Good, because the development build and the production build call the same server.
- Bad, because each question during development calls the Claude API and counts for the hourly limit.
- Bad, because a developer must change the URL by hand to test a change of the server in the app.

## Pros and Cons of the Options

### The live server in each build

- Good, because one command starts a working app.
- Good, because the client has one server URL.
- Bad, because development uses the live server.

### The live server in a separate script for the production build

- Good, because the reviewer sees the same build as the live app.
- Bad, because `pnpm start` still gives no answer for a reviewer.

### The local server in `pnpm start`, as in ADR-0005

- Good, because development does not use the live server.
- Bad, because it needs the private code of the server.

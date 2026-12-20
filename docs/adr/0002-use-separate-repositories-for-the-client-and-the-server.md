---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Use separate repositories for the client and the server

## Context and Problem Statement

Voilà AI Dashboard has two parts. The client is an Angular app on GitHub Pages. The server is a
Django API with a Claude agent on Render. Do the two parts go in one repository or in two?

## Decision Drivers

- The client and the server use different languages, package managers and test tools.
- The client has strict rules: 100% coverage, lint rules for the layers and Gherkin scenarios. The
  server has lighter rules.
- The tooling of the client expects Angular at the root of the repository. Examples are ESLint, the
  coverage check, the Pages scripts, the Git hooks and the Claude Code hook.
- The client and the server have different deployment targets.
- A change of the API contract must not break the client without a signal.

## Considered Options

- Two repositories: `voila-client` and `voila-server`
- One repository with a folder for each part
- One repository with a monorepo build tool, for example Nx

## Decision Outcome

Chosen option: "Two repositories", because each repository then has one language, one package
manager and one set of rules. The tooling of each part needs no extra paths.

[architecture.md](../architecture.md#repositories) describes the two repositories.

### Consequences

- Good, because each repository has its own CI, its own deployment and its own versions.
- Good, because the strict rules of the client do not apply to the server code.
- Good, because a reviewer can read each part alone.
- Bad, because the API contract is in two places: the types in the API service of the client and
  the README of the server.
- Bad, because a change of the contract needs a pull request in each repository.
- Bad, because a change in both parts cannot be one commit.
- Bad, because a client test cannot start the server from this repository. The integration
  scenarios replace the API with fixed answers.
- Neutral, because only the e2e scenarios call the real server. They find a contract that no longer
  matches.

### Confirmation

- The e2e scenarios run against the real server after each push to `main`.
- When the client must generate its types from the server, write a new ADR that reviews this
  decision.

## Pros and Cons of the Options

### Two repositories

- Good, because each repository has one language, one package manager and one set of rules.
- Good, because the client tooling keeps Angular at the root.
- Bad, because the contract has no single source.

### One repository with a folder for each part

- Good, because a change in both parts is one commit and one pull request.
- Good, because a test can start the server and the client together.
- Bad, because each tool of the client needs the path of the client folder.
- Bad, because the CI must find out which part changed. Then it runs only the checks of that part.
- Bad, because the rules for both parts are in one place. It is then less clear which rule applies
  to which part.

### One repository with a monorepo build tool, for example Nx

- Good, because the tool runs only the checks of the part that changed.
- Good, because the tool can share the contract types between the parts.
- Bad, because the tool adds configuration and a plugin for Python.
- Bad, because the Angular CLI and the Spartan CLI then run through the tool.
- Bad, because the project has only two parts, so the gain is small.

A monorepo is a better choice when a team often changes both parts in one change. It is also a
better choice when the client generates its types from the server.

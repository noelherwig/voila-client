---
status: accepted
date: 2026-12-20
decision-makers: Project owner
---

# Keep the frontend and the backend in separate repositories

## Context and Problem Statement

Voilà has an Angular frontend on GitHub Pages and a Django backend with a Claude agent on Render.
The backend is in the repository
[voila-server](https://github.com/noelherwig/voila-server). Where do we keep the code of the two
parts: in one monorepo or in two repositories?

The first version of this project was a monorepo: Angular at the root and Django in `backend/`. An
earlier attempt used the folders `frontend/` and `backend/`. This ADR records why we left the
monorepo.

## Decision Drivers

- Reviewers read the frontend: its structure, tests, documentation and choices.
- The frontend has strict rules: 100% coverage, lint rules for the layers, STE text and Gherkin
  scenarios. The backend has lighter rules.
- The project starts from `angular-spartan-template`. Its tooling expects Angular at the root of
  the repository.
- The frontend and the backend use different tools: pnpm and Node, uv and Python.
- The frontend and the backend have different deployments: GitHub Pages and Render.
- The project must stay small enough for one person to follow.

## Considered Options

- Two repositories: `voila-client` and `voila-server`
- One repository with Angular at the root and Django in `backend/`
- One repository with the folders `frontend/` and `backend/`

## Decision Outcome

Chosen option: "Two repositories", because the frontend then keeps the template tooling without
changes, and each repository has one toolchain and one set of rules.

### Consequences

- Good, because a reviewer finds only frontend code and frontend rules in this repository.
- Good, because the template tooling works without changes: ESLint, coverage, the Pages scripts,
  the Git hooks and the Claude Code hook.
- Good, because each repository has its own CI, its own deployment and its own versions.
- Bad, because the API contract is in two places: the types in the API service of the frontend and
  the README of the backend. A change of the contract needs a pull request in each repository.
- Bad, because a frontend test cannot start the backend from the same repository. The integration
  scenarios replace the API with fixed answers (`page.route`). Only the e2e scenarios call the real
  backend.
- Bad, because a change in both parts cannot be one commit.

### Confirmation

The API service of the frontend owns the types of the contract. The e2e scenarios fail when the
real backend no longer matches these types.

## Pros and Cons of the Options

### Two repositories

- Good, because each repository has one language, one package manager and one set of rules.
- Good, because the frontend stays the same as the template, so the template rules apply directly.
- Bad, because the contract can drift between the two repositories.

### One repository with Angular at the root and Django in `backend/`

- Good, because one pull request can change the frontend and the backend.
- Good, because the template tooling stays at the root.
- Bad, because each frontend tool must ignore `backend/`, and each rule file must tell which rules
  apply to which part.
- Bad, because the strict frontend rules and the lighter backend rules are in one repository.

### One repository with the folders `frontend/` and `backend/`

- Good, because one pull request can change the frontend and the backend.
- Good, because Playwright can start the frontend and the backend for each e2e run.
- Bad, because each path in the template tooling moves to `frontend/`: ESLint, coverage, the Pages
  scripts, CI, lint-staged, the Claude Code hook and the MCP configuration.
- Bad, because an earlier attempt with this layout grew too large for one person to follow.

## More Information

A monorepo is a better choice when a team changes both parts often in one change, or when the
frontend generates its types from the backend. We can merge the repositories later when that
happens.

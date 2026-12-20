---
status: accepted
date: 2026-12-20
decision-makers: N.M.G. Herwig
---

# Deploy main only after the e2e scenarios pass

## Context and Problem Statement

After a push to `main`, the workflows "CI" and "E2E" start at the same time. The workflow "Deploy"
waits only for CI. A build that fails the e2e scenarios therefore goes to GitHub Pages, and the
users see the error before the owner sees the failed run. Where do the e2e scenarios run, so that
they stop a broken build and the cost stays low when the team grows?

## Decision Drivers

- A broken build must not go to GitHub Pages.
- Each e2e run calls the real server and the Claude API. A run takes one to three minutes.
- The number of e2e runs must not grow with the number of pushes to a pull request.
- The repository belongs to a personal account. GitHub offers a merge queue only to organizations.

## Considered Options

- Run the e2e scenarios after CI on `main`, and deploy only after they pass
- Run the e2e scenarios on each pull request, as a required check
- Run the e2e scenarios in a merge queue
- Keep the current setup: the e2e scenarios run next to the deployment

## Decision Outcome

Chosen option: "Run the e2e scenarios after CI on `main`, and deploy only after they pass", because
it stops a broken build before the users see it, and it runs one time for each merge.

- The workflow "E2E" is a reusable workflow. It also keeps the manual start (`workflow_dispatch`).
- The workflow "Deploy" has two jobs. The job `e2e` calls the workflow "E2E" on the commit that CI
  tested. The job `deploy` needs the job `e2e`.
- When the server is down, the owner re-runs the failed jobs of the run "Deploy".

### Consequences

- Good, because a build that fails the e2e scenarios does not go to GitHub Pages.
- Good, because the cost grows with the number of merges, not with the number of pushes.
- Bad, because `main` can still contain a broken build. The owner then reverts the merge.
- Bad, because each deployment takes one to three minutes longer.
- Bad, because a failure of the server stops the deployment until a new run passes.
- Bad, because the merge of the Release PR also starts an e2e run.

## Pros and Cons of the Options

### Run the e2e scenarios after CI on `main`, and deploy only after they pass

- Good, because the users do not see a build that fails the e2e scenarios.
- Good, because it runs one time for each merge.
- Bad, because it finds the error after the merge, not before it.

### Run the e2e scenarios on each pull request, as a required check

- Good, because it finds the error before the merge.
- Bad, because it runs on each push. The cost and the load on the server grow with the team.
- Bad, because a failure of the server stops each pull request.
- Bad, because Dependabot pull requests need the access code as a Dependabot secret.

### Run the e2e scenarios in a merge queue

- Good, because it finds the error before the merge, and it runs one time for each merge.
- Bad, because GitHub offers a merge queue only to repositories of an organization.

### Keep the current setup: the e2e scenarios run next to the deployment

- Good, because the deployment does not wait.
- Bad, because a broken build goes to GitHub Pages.

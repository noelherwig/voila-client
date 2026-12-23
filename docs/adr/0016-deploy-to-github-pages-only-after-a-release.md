---
status: accepted
date: 2026-12-23
decision-makers: N.M.G. Herwig
---

# Deploy to GitHub Pages only after a release

## Context and Problem Statement

Each merge to `main` that passes CI and the e2e scenarios goes to GitHub Pages. The live app can then
have changes that no release contains. The owner also cannot choose the moment when a new version
goes live. When does a new version go to GitHub Pages?

## Decision Drivers

- The owner chooses the moment when a new version goes live.
- The live app always has a version number and a changelog.
- A build that fails the e2e scenarios must not go live. See
  [ADR-0009](./0009-deploy-main-only-after-the-e2e-scenarios-pass.md).
- The workflow stays simple: one long-lived branch, and small pull requests to `main`.

## Considered Options

- Deploy only a commit on `main` with a version tag
- Deploy when GitHub publishes a release
- Deploy from a separate `release` branch
- Keep the current setup: deploy each merge to `main`

## Decision Outcome

Chosen option: "Deploy only a commit on `main` with a version tag", because it gives the owner the
choice, and it keeps the checks before the deployment.

- The merge of the Release PR is the only merge that goes live. release-please then makes the version
  tag.
- The workflow "Deploy" still starts after CI on `main`. It runs the e2e scenarios after each merge.
- The job `release` looks for a version tag on the commit. Without a tag, the job `deploy` does not
  run.
- Each commit on `main` has its own CI run. Only a release waits in the queue of the deployment. A
  later merge then cannot cancel the deployment of a release.
- This decision adds to ADR-0009. The e2e scenarios still stop a broken build.

### Consequences

- Good, because the owner chooses when a new version goes live.
- Good, because the live app is always the same as a release.
- Good, because the e2e scenarios find an error before the release, not only after it.
- Bad, because a fix needs a second merge before the users get it.
- Bad, because release-please opens a Release PR only for changes such as `feat` and `fix`. Other
  changes wait for the next release.
- Bad, because the tag must exist before CI ends. release-please needs about half a minute, and CI
  needs about seven minutes. When release-please fails, the owner corrects it and re-runs all jobs of
  the run "Deploy".
- Bad, because a release that fails the e2e scenarios has a version number but does not go live.
- Bad, because a server change that needs a new client must wait for a release of the client.

## Pros and Cons of the Options

### Deploy only a commit on `main` with a version tag

- Good, because CI and the e2e scenarios test the exact commit that goes live.
- Good, because it needs no new branch and no new token.
- Bad, because the deployment depends on the order of two workflows.

### Deploy when GitHub publishes a release

- Good, because the start of the workflow shows its purpose.
- Bad, because the release exists before CI ends. The workflow must then wait for CI itself.
- Bad, because a release from the default GitHub token does not start a workflow.

### Deploy from a separate `release` branch

- Good, because the branch always shows the live version.
- Bad, because the owner must keep two branches the same.
- Bad, because release-please already makes the version on `main`.

### Keep the current setup: deploy each merge to `main`

- Good, because each fix goes live after one merge.
- Bad, because the owner cannot choose the moment.
- Bad, because the live app can have changes without a version number.

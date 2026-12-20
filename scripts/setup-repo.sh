#!/usr/bin/env bash
# One-time setup of a GitHub repository. A new repository does not get the template settings.
# Run this script one time for each new repository. On Windows, use Git Bash.
#
# Requires: GitHub CLI (`gh auth login`). Run the script from the repository folder.
# Usage:    bash scripts/setup-repo.sh            # normal repository
#           bash scripts/setup-repo.sh --template  # also mark it as a template repository
set -euo pipefail

repo="$(gh repo view --json nameWithOwner --jq .nameWithOwner)"
echo "Configuring $repo"

echo "- Merge settings: squash only, PR title as commit message, delete merged branches"
gh repo edit "$repo" \
  --enable-squash-merge --enable-merge-commit=false --enable-rebase-merge=false \
  --delete-branch-on-merge
gh api -X PATCH "repos/$repo" \
  -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY >/dev/null

if [[ "${1:-}" == "--template" ]]; then
  echo "- Marking as template repository"
  gh repo edit "$repo" --template
fi

echo "- Actions: write permissions, allow creating PRs (needed by release-please)"
gh api -X PUT "repos/$repo/actions/permissions/workflow" \
  -f default_workflow_permissions=write -F can_approve_pull_request_reviews=true >/dev/null

echo "- Dependabot alerts and security updates"
gh api -X PUT "repos/$repo/vulnerability-alerts" >/dev/null
gh api -X PUT "repos/$repo/automated-security-fixes" >/dev/null

echo "- Ruleset for main: PRs required, CI must pass, no force pushes"
gh api -X POST "repos/$repo/rulesets" --input - >/dev/null <<'JSON'
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["squash"]
      }
    },
    {
      "type": "required_status_checks",
      "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [
          { "context": "Lint, format & typecheck" },
          { "context": "Unit & integration tests (100% coverage)" },
          { "context": "Production build (bundle budgets)" },
          { "context": "E2E tests (Chromium, Firefox, WebKit)" },
          { "context": "conventional-title" },
          { "context": "linked-issue" },
          { "context": "dependency-adr" }
        ]
      }
    }
  ]
}
JSON

echo "- GitHub Pages from the gh-pages branch"
if gh api "repos/$repo/branches/gh-pages" >/dev/null 2>&1; then
  gh api -X POST "repos/$repo/pages" -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null 2>&1 \
    || gh api -X PUT "repos/$repo/pages" -f "source[branch]=gh-pages" -f "source[path]=/" >/dev/null
  echo "  Pages URL: $(gh api "repos/$repo/pages" --jq .html_url)"
else
  echo "  gh-pages does not exist yet. It is created by the first deploy (push to main)."
  echo "  Run this script again after that deploy to switch Pages on."
fi

echo "Done."

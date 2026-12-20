// Checks that a pull request closes an issue: "Closes #<issue>" in the description. The rule is in
// CONTRIBUTING.md. The "PR checks" workflow runs this script.
// Usage: PR_DESCRIPTION=... PR_AUTHOR_TYPE=User PR_HEAD_BRANCH=... node scripts/check-linked-issue.mjs
const LINKED_ISSUE = /\b(close[sd]?|fix(e[sd])?|resolve[sd]?)\s+#\d+\b/i;
const RELEASE_PLEASE_BRANCH = /^release-please--/;

/**
 * Finds the problem when a pull request does not close an issue. A pull request from a bot and
 * the Release PR of release-please do not need an issue.
 *
 * @param pullRequest The description, the author type ("User" or "Bot") and the head branch.
 * @returns A message, or undefined when the pull request is correct.
 */
export function findLinkedIssueProblem({ description, authorType, headBranch }) {
  if (authorType === 'Bot' || RELEASE_PLEASE_BRANCH.test(headBranch)) {
    return undefined;
  }

  const visibleDescription = toVisibleText(description);

  return LINKED_ISSUE.test(visibleDescription)
    ? undefined
    : 'Write "Closes #<issue>" in the description of the pull request. Each pull request closes an issue.';
}

// Removes the HTML comments, as GitHub does when it shows the description. A comment ends at the
// first "-->". A comment without an end hides the rest of the text.
function toVisibleText(description) {
  const [textBeforeComments, ...commentParts] = description.split('<!--');
  const textAfterComments = commentParts.map((commentPart) => {
    const commentEnd = commentPart.indexOf('-->');

    return commentEnd === -1 ? '' : commentPart.slice(commentEnd + '-->'.length);
  });

  return [textBeforeComments, ...textAfterComments].join('');
}

if (import.meta.main) {
  const problem = findLinkedIssueProblem({
    description: process.env.PR_DESCRIPTION ?? '',
    authorType: process.env.PR_AUTHOR_TYPE ?? '',
    headBranch: process.env.PR_HEAD_BRANCH ?? '',
  });

  if (problem) {
    console.error(problem);
    process.exit(1);
  }

  console.log('The pull request closes an issue, or it does not need one.');
}

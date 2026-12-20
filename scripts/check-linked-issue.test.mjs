import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findLinkedIssueProblem } from './check-linked-issue.mjs';

const HUMAN_PULL_REQUEST = { authorType: 'User', headBranch: 'chore/sample' };

describe('findLinkedIssueProblem', () => {
  describe('Linked issue', () => {
    it('should accept "Closes" with an issue number', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: '## Change\n\nCloses #28\n' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.equal(problem, undefined);
    });

    it('should accept "Fixes" with an issue number', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: 'Fixes #7' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.equal(problem, undefined);
    });

    it('should accept "resolved" in lower case', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: 'This change resolved #7.' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.equal(problem, undefined);
    });

    it('should report the empty "Closes #" of the template', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: '## Change\n\nCloses #\n' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.match(problem, /Closes #<issue>/);
    });

    it('should report an issue number without a keyword', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: 'See #28.' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.match(problem, /Closes #<issue>/);
    });

    it('should report a linked issue in an HTML comment', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: '<!-- Closes #28 -->' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.match(problem, /Closes #<issue>/);
    });

    it('should report a linked issue in an HTML comment without an end', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: '## Change\n\n<!-- Closes #28' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.match(problem, /Closes #<issue>/);
    });

    it('should accept a linked issue after an HTML comment', () => {
      const pullRequest = {
        ...HUMAN_PULL_REQUEST,
        description: '<!-- Write what this pull request changes. -->\n\nCloses #28',
      };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.equal(problem, undefined);
    });

    it('should report an empty description', () => {
      const pullRequest = { ...HUMAN_PULL_REQUEST, description: '' };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.match(problem, /Closes #<issue>/);
    });
  });

  describe('Exceptions', () => {
    it('should skip a pull request from a bot', () => {
      const pullRequest = {
        authorType: 'Bot',
        headBranch: 'dependabot/npm/vitest',
        description: '',
      };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.equal(problem, undefined);
    });

    it('should skip the Release PR of release-please also with a personal token', () => {
      const pullRequest = {
        authorType: 'User',
        headBranch: 'release-please--branches--main',
        description: '',
      };

      const problem = findLinkedIssueProblem(pullRequest);

      assert.equal(problem, undefined);
    });
  });
});

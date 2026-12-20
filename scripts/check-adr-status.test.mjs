import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findAdrsWithoutFinalStatus } from './check-adr-status.mjs';

describe('findAdrsWithoutFinalStatus', () => {
  it('should accept an accepted ADR', () => {
    const adrs = [toAdr('0001-a.md', 'accepted')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, []);
  });

  it('should accept a rejected ADR', () => {
    const adrs = [toAdr('0001-a.md', 'rejected')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, []);
  });

  it('should accept a deprecated ADR', () => {
    const adrs = [toAdr('0001-a.md', 'deprecated')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, []);
  });

  it('should accept a superseded ADR', () => {
    const adrs = [toAdr('0001-a.md', 'superseded by ADR-0002')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, []);
  });

  it('should report a proposed ADR', () => {
    const adrs = [toAdr('0001-a.md', 'proposed')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.equal(problems.length, 1);
    assert.match(problems[0], /^0001-a\.md: the status is "proposed"/);
  });

  it('should report a status with a typing error', () => {
    const adrs = [toAdr('0001-a.md', 'acepted')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.match(problems[0], /the status is "acepted"/);
  });

  it('should report an ADR without a status', () => {
    const adrs = [{ fileName: '0001-a.md', content: '---\ndate: 2026-12-18\n---\n\n# Title\n' }];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, ['0001-a.md: the front matter has no status.']);
  });

  it('should report an ADR without front matter', () => {
    const adrs = [{ fileName: '0001-a.md', content: '# Title\n\nstatus: accepted\n' }];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, ['0001-a.md: the front matter has no status.']);
  });

  it('should read front matter with Windows line endings', () => {
    const adrs = [
      { fileName: '0001-a.md', content: '---\r\nstatus: accepted\r\n---\r\n\r\n# Title\r\n' },
    ];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.deepEqual(problems, []);
  });

  it('should report only the ADRs without a final status', () => {
    const adrs = [toAdr('0001-a.md', 'accepted'), toAdr('0002-b.md', 'proposed')];

    const problems = findAdrsWithoutFinalStatus(adrs);

    assert.equal(problems.length, 1);
    assert.match(problems[0], /^0002-b\.md/);
  });
});

function toAdr(fileName, status) {
  return { fileName, content: `---\nstatus: ${status}\ndate: 2026-12-18\n---\n\n# Title\n` };
}

// Checks that each ADR has a final status. An ADR on main is a decision, not a proposal.
// Usage: pnpm adr:check
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const FINAL_STATUS_PATTERN = /^(accepted|rejected|deprecated|superseded by ADR-\d{4})$/;

/**
 * Finds the ADRs that do not have a final status.
 *
 * @param adrs The file name and the content of each ADR.
 * @returns A message for each ADR without a final status.
 */
export function findAdrsWithoutFinalStatus(adrs) {
  return adrs.flatMap(({ fileName, content }) => {
    const status = toFrontMatterStatus(content);

    if (status === undefined) {
      return [`${fileName}: the front matter has no status.`];
    }

    if (!FINAL_STATUS_PATTERN.test(status)) {
      return [
        `${fileName}: the status is "${status}". Use accepted, rejected, deprecated or superseded by ADR-XXXX.`,
      ];
    }

    return [];
  });
}

function toFrontMatterStatus(content) {
  const frontMatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1];

  return frontMatter === undefined ? undefined : /^status:\s*(.+?)\s*$/m.exec(frontMatter)?.[1];
}

if (import.meta.main) {
  const adrDir = resolve(import.meta.dirname, '..', 'docs', 'adr');
  const adrs = readdirSync(adrDir)
    .filter((fileName) => /^\d{4}-.+\.md$/.test(fileName))
    .map((fileName) => ({ fileName, content: readFileSync(join(adrDir, fileName), 'utf8') }));
  const problems = findAdrsWithoutFinalStatus(adrs);

  if (problems.length > 0) {
    console.error('Each ADR needs a final status before it goes into main:');
    problems.forEach((problem) => console.error(`- ${problem}`));
    process.exit(1);
  }

  console.log(`All ${adrs.length} ADRs have a final status.`);
}

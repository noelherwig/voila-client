// Checks that an ADR records each new dependency. The rule is in CONTRIBUTING.md. The "PR checks"
// workflow runs this script.
// Usage: node scripts/check-dependency-adr.mjs <base-ref>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const ADR_PATH = /^docs\/adr\/\d{4}-.+\.md$/;

/**
 * Finds the new packages that no ADR of the pull request names. A changed version, a move between
 * dependencies and devDependencies, and a removed package need no ADR.
 *
 * @param change The package.json of the base branch and of the pull request, and the ADR files
 * that the pull request adds or changes.
 * @returns A message for each new package without an ADR.
 */
export function findDependenciesWithoutAdr({ basePackage, headPackage, adrFiles }) {
  const basePackageNames = new Set(toPackageNames(basePackage));
  const adrText = adrFiles.map(({ content }) => content).join('\n');

  return toPackageNames(headPackage)
    .filter((packageName) => !basePackageNames.has(packageName))
    .filter((packageName) => !adrText.includes(packageName))
    .map(
      (packageName) =>
        `${packageName}: record the new dependency in an ADR that this pull request adds or changes.`,
    );
}

function toPackageNames({ dependencies = {}, devDependencies = {} }) {
  return [...Object.keys(dependencies), ...Object.keys(devDependencies)];
}

function runGit(args) {
  return execFileSync('git', args, { encoding: 'utf8' });
}

if (import.meta.main) {
  const baseRef = process.argv[2];

  if (!baseRef) {
    console.error('Give the base branch: node scripts/check-dependency-adr.mjs origin/main');
    process.exit(1);
  }

  const rootDir = resolve(import.meta.dirname, '..');
  const basePackage = JSON.parse(runGit(['show', `${baseRef}:package.json`]));
  const headPackage = JSON.parse(readFileSync(resolve(rootDir, 'package.json'), 'utf8'));
  const adrFiles = runGit(['diff', '--name-only', '--diff-filter=AM', `${baseRef}...HEAD`])
    .split('\n')
    .filter((filePath) => ADR_PATH.test(filePath))
    .map((filePath) => ({
      fileName: basename(filePath),
      content: readFileSync(resolve(rootDir, filePath), 'utf8'),
    }));
  const problems = findDependenciesWithoutAdr({ basePackage, headPackage, adrFiles });

  if (problems.length > 0) {
    console.error('Each new dependency needs the approval of the project owner and an ADR:');
    problems.forEach((problem) => console.error(`- ${problem}`));
    process.exit(1);
  }

  console.log('Each new dependency has an ADR.');
}

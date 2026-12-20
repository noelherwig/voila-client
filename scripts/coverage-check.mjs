// Checks the coverage of the unit tests.
// The script fails when the coverage is below 100% (statements, branches, functions or lines).
// It also fails when a source file in src/app is not loaded by a test. The report does not show
// these files. Write a test for untested own code, or remove that code.
// Usage: node scripts/coverage-check.mjs (run the unit tests with --coverage first)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import libCoverage from 'istanbul-lib-coverage';
import { isTypeOnlySource } from './is-type-only-source.mjs';

const root = resolve(import.meta.dirname, '..');
const input = join(root, 'coverage/coverage-final.json');

const toPosix = (path) => relative(root, path).split(sep).join('/');
// A file with only types has no code after the compilation, so it has no code to cover.
const isCountedSource = (path) => {
  const file = toPosix(path);
  return (
    file.startsWith('src/app/') &&
    file.endsWith('.ts') &&
    !file.endsWith('.spec.ts') &&
    !isTypeOnlySource(readFileSync(path, 'utf8'))
  );
};

function listSourceFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listSourceFiles(path) : [path];
  });
}

if (!existsSync(input)) {
  console.error('Missing coverage/coverage-final.json. Run "pnpm test:coverage".');
  process.exit(1);
}

const coverageMap = libCoverage.createCoverageMap({});
const coverageData = JSON.parse(readFileSync(input, 'utf8'));
for (const [path, fileCoverage] of Object.entries(coverageData)) {
  if (isCountedSource(path)) {
    coverageMap.merge({ [path]: fileCoverage });
  }
}

const covered = new Set(coverageMap.files().map(toPosix));
const notLoaded = listSourceFiles(join(root, 'src/app'))
  .filter(isCountedSource)
  .map(toPosix)
  .filter((file) => !covered.has(file));

console.log('\nCoverage report: coverage/index.html');

const summary = coverageMap.getCoverageSummary();
const metricsBelowTarget = ['statements', 'branches', 'functions', 'lines'].filter(
  (metric) => summary[metric].total > 0 && summary[metric].covered < summary[metric].total,
);

if (metricsBelowTarget.length > 0) {
  console.error(`\nCoverage is below 100% for: ${metricsBelowTarget.join(', ')}.`);
}

if (notLoaded.length > 0) {
  console.error('\nNot loaded by any test (not in the report above):');
  notLoaded.forEach((file) => console.error(`  - ${file}`));
}

if (metricsBelowTarget.length > 0 || notLoaded.length > 0) {
  console.error('\nWrite a test for the untested own code, or remove that code.');
  process.exit(1);
}

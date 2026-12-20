// Merges the unit and integration coverage into one report.
// The script fails when the coverage is below 100% (statements, branches, functions or lines).
// It also fails when a source file in src/app is not loaded by a test. The report does not show
// these files. Write a test for untested own code, or remove that code.
// Usage: node scripts/coverage-merge.mjs (run both test layers with --coverage first)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import libCoverage from 'istanbul-lib-coverage';
import libReport from 'istanbul-lib-report';
import reports from 'istanbul-reports';
import { isTypeOnlySource } from './is-type-only-source.mjs';

const root = resolve(import.meta.dirname, '..');
const inputs = ['coverage/unit/coverage-final.json', 'coverage/integration/coverage-final.json'];
const outputDir = join(root, 'coverage/merged');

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

const coverageMap = libCoverage.createCoverageMap({});
for (const input of inputs) {
  const file = join(root, input);
  if (!existsSync(file)) {
    console.error(`Missing ${input}. Run "pnpm test:coverage" to produce both coverage reports.`);
    process.exit(1);
  }

  const coverageData = JSON.parse(readFileSync(file, 'utf8'));
  for (const [path, fileCoverage] of Object.entries(coverageData)) {
    if (isCountedSource(path)) {
      coverageMap.merge({ [path]: fileCoverage });
    }
  }
}

const context = libReport.createContext({ dir: outputDir, coverageMap });
for (const reporter of ['html', 'lcovonly', 'text']) {
  reports.create(reporter).execute(context);
}

const covered = new Set(coverageMap.files().map(toPosix));
const notLoaded = listSourceFiles(join(root, 'src/app'))
  .filter(isCountedSource)
  .map(toPosix)
  .filter((file) => !covered.has(file));

console.log('\nMerged coverage report: coverage/merged/index.html');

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

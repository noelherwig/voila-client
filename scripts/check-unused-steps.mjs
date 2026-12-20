// Checks that each Gherkin step is used in a scenario. `bddgen export --unused-steps` lists the
// unused steps, but it exits with 0. This script fails when the list is not empty.
// Usage: pnpm features:check
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';

/**
 * Reads the number of unused steps from the output of `bddgen export --unused-steps`.
 *
 * @param output The output of the command.
 * @returns The number of unused steps, or undefined when the output has no count.
 */
export function toUnusedStepCount(output) {
  const countText = /Unused steps \((\d+)\):/.exec(output)?.[1];

  return countText === undefined ? undefined : Number(countText);
}

if (import.meta.main) {
  const rootDir = resolve(import.meta.dirname, '..');
  const require = createRequire(import.meta.url);
  const bddgenPath = join(
    dirname(require.resolve('playwright-bdd/package.json')),
    'dist/cli/index.js',
  );
  const { stdout, stderr } = spawnSync(
    process.execPath,
    [bddgenPath, 'export', '--unused-steps', '--config', 'tests/steps-check.config.ts'],
    {
      cwd: rootDir,
      encoding: 'utf8',
    },
  );
  const output = `${stdout}${stderr}`;
  const unusedStepCount = toUnusedStepCount(output);

  if (unusedStepCount === undefined) {
    console.error('The script cannot read the number of unused steps from bddgen:');
    console.error(output);
    process.exit(1);
  }

  if (unusedStepCount > 0) {
    console.error('Each step must be used in a scenario. Remove the unused steps:');
    console.error(output);
    process.exit(1);
  }

  console.log('Each step is used in a scenario.');
}

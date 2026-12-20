// PostToolUse hook: formats and lints each file that Claude edits. It reports the remaining
// lint errors to Claude. Claude then fixes them immediately.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();

const input = JSON.parse(readFileSync(0, 'utf8'));
const file = input.tool_input?.file_path;
if (!file || !/\.(ts|html|mjs|js|json|css|md|ya?ml)$/.test(file) || file.includes('node_modules')) {
  process.exit(0);
}

const run = (bin, args) =>
  execFileSync(process.execPath, [join(root, bin), ...args], {
    cwd: root,
    stdio: 'pipe',
    encoding: 'utf8',
  });

try {
  run('node_modules/prettier/bin/prettier.cjs', ['--write', '--ignore-unknown', file]);
} catch {
  // The linter or the compiler reports a file that it cannot parse.
}

if (/\.(ts|html|mjs|js)$/.test(file)) {
  try {
    run('node_modules/eslint/bin/eslint.js', ['--fix', '--no-warn-ignored', file]);
  } catch (error) {
    process.stderr.write(`ESLint found problems in ${file}:\n${error.stdout ?? error.message}`);
    process.exit(2);
  }
}

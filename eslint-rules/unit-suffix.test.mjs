import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { dirname } from 'node:path';
import { ESLint } from 'eslint';

const PROJECT_ROOT = dirname(import.meta.dirname);

// The project service needs a file of the app project. ESLint lints the given code, not the file.
const APP_FILE_PATH = 'src/main.ts';

const eslint = new ESLint({ cwd: PROJECT_ROOT });

describe('Unit suffix on numeric constants', () => {
  it('should report a number constant with a measure word and no unit suffix', async () => {
    const messages = await lintNamingConvention('export const AXIS_HEIGHT = 64;');

    assert.equal(messages.length, 1);
  });

  it('should report a measure word in the middle of the name', async () => {
    const messages = await lintNamingConvention('export const SAVE_DELAY_DEFAULT = 500;');

    assert.equal(messages.length, 1);
  });

  it('should accept a number constant with a measure word and a unit suffix', async () => {
    const messages = await lintNamingConvention('export const AXIS_HEIGHT_PX = 64;');

    assert.deepEqual(messages, []);
  });

  it('should accept a number constant without a measure word', async () => {
    const messages = await lintNamingConvention('export const MAX_ATTEMPTS = 3;');

    assert.deepEqual(messages, []);
  });

  it('should accept a string constant with a measure word', async () => {
    const messages = await lintNamingConvention("export const GAP = 'gap-4';");

    assert.deepEqual(messages, []);
  });

  it('should accept a measure word inside a longer word', async () => {
    const messages = await lintNamingConvention('export const MESSAGES = 3;');

    assert.deepEqual(messages, []);
  });
});

async function lintNamingConvention(code) {
  const [lintResult] = await eslint.lintText(code, { filePath: APP_FILE_PATH });

  return lintResult.messages.filter(
    (message) => message.ruleId === '@typescript-eslint/naming-convention' || message.fatal,
  );
}

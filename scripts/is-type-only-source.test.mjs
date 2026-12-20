import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { isTypeOnlySource } from './is-type-only-source.mjs';

describe('isTypeOnlySource', () => {
  it('should accept a file with only a type alias', () => {
    const sourceCode = "export type ThemePreference = 'light' | 'dark';";

    const isTypeOnly = isTypeOnlySource(sourceCode);

    assert.equal(isTypeOnly, true);
  });

  it('should accept a file with interfaces, comments and type imports', () => {
    const sourceCode = [
      "import { type Member } from './member';",
      '/** A list of members. */',
      'export interface MemberList {',
      '  readonly members: readonly Member[];',
      '}',
    ].join('\n');

    const isTypeOnly = isTypeOnlySource(sourceCode);

    assert.equal(isTypeOnly, true);
  });

  it('should reject a file with a constant', () => {
    const sourceCode = "export type Theme = 'light';\nexport const DEFAULT_THEME: Theme = 'light';";

    const isTypeOnly = isTypeOnlySource(sourceCode);

    assert.equal(isTypeOnly, false);
  });

  it('should reject a file with a function', () => {
    const sourceCode = 'export function isLate(): boolean {\n  return true;\n}';

    const isTypeOnly = isTypeOnlySource(sourceCode);

    assert.equal(isTypeOnly, false);
  });

  it('should reject a file with an enum', () => {
    const sourceCode = 'export enum Theme {\n  Light,\n  Dark,\n}';

    const isTypeOnly = isTypeOnlySource(sourceCode);

    assert.equal(isTypeOnly, false);
  });

  it('should reject a file with a side-effect import', () => {
    const sourceCode = "import './polyfills';\nexport type Theme = 'light';";

    const isTypeOnly = isTypeOnlySource(sourceCode);

    assert.equal(isTypeOnly, false);
  });
});

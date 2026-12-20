import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findDependenciesWithoutAdr } from './check-dependency-adr.mjs';

const BASE_PACKAGE = {
  dependencies: { '@angular/core': '^22.3.0' },
  devDependencies: { vitest: '^5.0.0' },
};

describe('findDependenciesWithoutAdr', () => {
  describe('Changed versions', () => {
    it('should accept a pull request that only changes a version', () => {
      const headPackage = {
        dependencies: { '@angular/core': '^22.4.0' },
        devDependencies: { vitest: '^5.1.0' },
      };

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles: [],
      });

      assert.deepEqual(problems, []);
    });

    it('should accept a package that moves from devDependencies to dependencies', () => {
      const headPackage = { dependencies: { '@angular/core': '^22.3.0', vitest: '^5.0.0' } };

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles: [],
      });

      assert.deepEqual(problems, []);
    });

    it('should accept a removed package', () => {
      const headPackage = { dependencies: { '@angular/core': '^22.3.0' } };

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles: [],
      });

      assert.deepEqual(problems, []);
    });
  });

  describe('New packages', () => {
    it('should report a new dependency without an ADR', () => {
      const headPackage = {
        ...BASE_PACKAGE,
        dependencies: { ...BASE_PACKAGE.dependencies, 'date-fns': '^4.0.0' },
      };

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles: [],
      });

      assert.deepEqual(problems, [
        'date-fns: record the new dependency in an ADR that this pull request adds or changes.',
      ]);
    });

    it('should report a new dev dependency without an ADR', () => {
      const headPackage = {
        ...BASE_PACKAGE,
        devDependencies: { ...BASE_PACKAGE.devDependencies, knip: '^6.0.0' },
      };

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles: [],
      });

      assert.deepEqual(problems, [
        'knip: record the new dependency in an ADR that this pull request adds or changes.',
      ]);
    });

    it('should accept a new dependency that an ADR of the pull request names', () => {
      const headPackage = {
        ...BASE_PACKAGE,
        dependencies: { ...BASE_PACKAGE.dependencies, 'date-fns': '^4.0.0' },
      };
      const adrFiles = [
        {
          fileName: '0001-use-date-fns.md',
          content: '# Use date-fns for dates\n\nWe add `date-fns`.',
        },
      ];

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles,
      });

      assert.deepEqual(problems, []);
    });

    it('should report a new dependency when the ADR of the pull request names a different package', () => {
      const headPackage = {
        ...BASE_PACKAGE,
        dependencies: { ...BASE_PACKAGE.dependencies, 'date-fns': '^4.0.0', luxon: '^3.0.0' },
      };
      const adrFiles = [{ fileName: '0001-use-date-fns.md', content: 'We add date-fns.' }];

      const problems = findDependenciesWithoutAdr({
        basePackage: BASE_PACKAGE,
        headPackage,
        adrFiles,
      });

      assert.deepEqual(problems, [
        'luxon: record the new dependency in an ADR that this pull request adds or changes.',
      ]);
    });

    it('should accept a package.json without dependencies on the base branch', () => {
      const headPackage = { devDependencies: { vitest: '^5.0.0' } };
      const adrFiles = [{ fileName: '0001-use-vitest.md', content: 'We add vitest.' }];

      const problems = findDependenciesWithoutAdr({ basePackage: {}, headPackage, adrFiles });

      assert.deepEqual(problems, []);
    });
  });
});

import { defineConfig } from 'vitest/config';

// Unit tests run in jsdom. The options in angular.json have priority.
export default defineConfig({
  test: {
    // Restore each vi.spyOn() after each test. A test then does not need cleanup code.
    restoreMocks: true,
    environment: 'jsdom',
    // Run in a time zone west of UTC. A date that moves to the day before then fails a test.
    env: { TZ: 'America/Los_Angeles' },
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage',
      // The coverage rule counts only the own code in src/app.
      exclude: ['libs/**', 'src/testing/**', '**/*.spec.ts'],
      reporter: ['json', 'html', 'lcovonly', 'text'],
    },
  },
});

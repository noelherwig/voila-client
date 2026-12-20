import { defineConfig } from 'vitest/config';

// Unit tests run in jsdom. The options in angular.json have priority.
export default defineConfig({
  test: {
    // Restore each vi.spyOn() after each test. A test then does not need cleanup code.
    restoreMocks: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage/unit',
      reporter: ['json', 'text-summary'],
    },
  },
});

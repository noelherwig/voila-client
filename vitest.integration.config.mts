import { defineConfig } from 'vitest/config';

// Integration tests run in a real Chromium. angular.json configures the browser mode.
export default defineConfig({
  test: {
    // Restore each vi.spyOn() after each test. A test then does not need cleanup code.
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reportsDirectory: 'coverage/integration',
      reporter: ['json', 'text-summary'],
    },
  },
});

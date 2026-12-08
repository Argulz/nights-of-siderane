import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'editor/**/*.test.ts', 'content/**/*.test.ts'],
    passWithNoTests: true,
  },
});

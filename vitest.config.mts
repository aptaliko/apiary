import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@': path.resolve(process.cwd(), 'src') },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    exclude: ['tests/e2e/**', 'node_modules/**'],
    setupFiles: ['tests/setup-env.ts'],
    globalSetup: ['tests/helpers/global-setup.ts'],
    // Database suites share one PostgreSQL database; run files one at a time.
    fileParallelism: false,
  },
});

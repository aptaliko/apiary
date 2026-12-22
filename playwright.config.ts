import { existsSync } from 'node:fs';
import { defineConfig, devices } from '@playwright/test';

// Load the git-ignored local values, then point the database at the test
// database. Both this process (the test's own fixtures) and the dev server it
// starts must read and write the same database, or the fixtures are invisible
// to the app.
if (existsSync('.env.local')) {
  process.loadEnvFile('.env.local');
}
if (process.env.DATABASE_URL_TEST) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
}

// A dedicated port: other projects' dev servers may already hold 3000.
const port = process.env.E2E_PORT ?? '3100';
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: `pnpm dev --port ${port}`,
    url: baseURL,
    // Never reuse a server started outside this run: it may be on the dev database.
    reuseExistingServer: false,
    // BETTER_AUTH_URL is the trusted origin and the base of mail links: it must
    // name the port this run serves, not the one in .env.local.
    env: {
      ...process.env,
      DATABASE_URL: process.env.DATABASE_URL_TEST ?? '',
      BETTER_AUTH_URL: baseURL,
      // The gate tests need an admin without TOTP to be refused, so the dev skip is off here.
      DEV_SKIP_ADMIN_TOTP: '',
      // The member sign-up test goes through the sign-up form, an optional add-on.
      MEMBER_SIGN_UP: 'true',
    },
    timeout: 120_000,
  },
});

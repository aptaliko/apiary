import { existsSync } from 'node:fs';

// Vitest does not read .env files. Load the git-ignored local values so that
// DATABASE_URL_TEST and the other keys are available to every test file.
if (existsSync('.env.local')) {
  process.loadEnvFile('.env.local');
}

// The application's db client reads DATABASE_URL. Under test it must point at
// the test database, never at the development one.
if (process.env.DATABASE_URL_TEST) {
  process.env.DATABASE_URL = process.env.DATABASE_URL_TEST;
}

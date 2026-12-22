import { existsSync } from 'node:fs';
import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

// Runs once before the test suite: brings DATABASE_URL_TEST up to the current
// migrations, so every `pnpm test` starts from the real schema.
export default async function globalSetup(): Promise<void> {
  if (existsSync('.env.local')) {
    process.loadEnvFile('.env.local');
  }
  const url = process.env.DATABASE_URL_TEST;
  if (!url) {
    throw new Error('DATABASE_URL_TEST is not set. Copy .env.example to .env.local.');
  }
  const pool = new Pool({ connectionString: url, max: 1 });
  try {
    await migrate(drizzle(pool), {
      migrationsFolder: path.resolve(process.cwd(), 'src/db/migrations'),
    });
  } finally {
    await pool.end();
  }
}

import path from 'node:path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Client } from 'pg';
import { errorFields, logger } from '@/lib/logger';

// Brings the database up to the migration files in src/db/migrations (or MIGRATIONS_DIR in the
// image). It runs at every start, before the server takes requests (src/instrumentation.ts), so
// a deployment and a restart both migrate.
//
// One session-level advisory lock serialises the runs: when several instances start together, the
// first migrates and the others wait, then find nothing left to do. A failure throws, so the
// process stops rather than serve a half-migrated schema.

const MIGRATION_LOCK = 42420002;

export function migrationsFolder(): string {
  return process.env.MIGRATIONS_DIR ?? path.resolve(process.cwd(), 'src/db/migrations');
}

export async function runMigrations(url: string | undefined = process.env.DATABASE_URL): Promise<void> {
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env.local.');
  const client = new Client({ connectionString: url });
  await client.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK]);
    await migrate(drizzle(client), { migrationsFolder: migrationsFolder() });
    logger.info('database migrations up to date');
  } catch (err) {
    logger.error('database migration failed', errorFields(err));
    throw err;
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK]).catch(() => undefined);
    await client.end();
  }
}

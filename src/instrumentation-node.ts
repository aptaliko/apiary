import { runMigrations } from '@/db/migrate';

// Migrates the database before the server takes requests. A failed migration stops the process,
// so a half-migrated schema is never served.
export async function migrateOrExit(): Promise<void> {
  try {
    await runMigrations();
  } catch {
    process.exit(1);
  }
}

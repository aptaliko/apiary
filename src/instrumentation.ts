// Next.js calls register() once when a server starts, before it takes requests. The database is
// migrated here, so every start (a new deployment included) brings the schema up to date.
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { migrateOrExit } = await import('./instrumentation-node');
  await migrateOrExit();
}

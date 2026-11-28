const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', '::1', 'postgres']);

/** Throws unless the database host is this machine or the compose `postgres` service. */
export function assertLocalDatabase(databaseUrl: string | undefined): void {
  let host = '';
  try {
    host = new URL(databaseUrl ?? '').hostname;
  } catch {
    // falls through to the refusal below
  }
  if (!LOCAL_HOSTS.has(host)) {
    throw new Error(
      `Refusing to seed: DATABASE_URL host "${host || 'unknown'}" is not localhost, 127.0.0.1, ::1 or postgres.`,
    );
  }
}

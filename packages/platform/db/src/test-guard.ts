/** The database name is the URL path without the leading slash; query strings are ignored. */
export function databaseNameFromUrl(url: string): string {
  return new URL(url).pathname.replace(/^\//, '');
}

/**
 * Automated tests truncate tables, so they may only ever touch a database
 * whose name ends in `_test`. Never let a developer's working database through.
 */
export function assertTestDatabase(url: string | undefined = process.env.DATABASE_URL): void {
  if (!url) {
    throw new Error('DATABASE_URL is not set');
  }
  const name = databaseNameFromUrl(url);
  if (!name.endsWith('_test')) {
    throw new Error(
      `Refusing to reset database "${name}": automated tests only run against a database whose name ends in _test`,
    );
  }
}

// One command to get a working local environment. Safe to re-run: existing
// .env values are never overwritten, the seed is idempotent.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import {
  ENV_EXAMPLE_PATH,
  ENV_PATH,
  ROOT,
  WEB_ENV_PATH,
  checkDocker,
  assertLocalDatabaseUrl,
  databaseExists,
  databaseName,
  databaseUrls,
  docker,
  fail,
  generateSecret,
  hasPortConflict,
  mergeEnv,
  migrateDeploy,
  parseEnv,
  portConflictMessage,
  postgresPort,
  printAccounts,
  psql,
  readEnvFile,
  run,
  waitForPostgres,
  withPort,
} from './lib.mjs';

const step = (text) => console.log(`\n==> ${text}`);

function writeMerged(path, baseText, defaults) {
  const existing = existsSync(path) ? readFileSync(path, 'utf8') : baseText;
  const { text, added } = mergeEnv(existing, defaults);
  if (text !== existing || !existsSync(path)) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  return added;
}

/** Applies POSTGRES_PORT to the two database URLs (only when it differs). */
function applyPostgresPort(path) {
  const text = readFileSync(path, 'utf8');
  const port = postgresPort(parseEnv(text));
  const updated = text
    .split('\n')
    .map((line) => {
      const match = /^((?:TEST_)?DATABASE_URL)=(.*?)(\r?)$/.exec(line);
      if (!match) return line;
      const url = withPort(match[2], port);
      return url === match[2] ? line : `${match[1]}=${url}${match[3]}`;
    })
    .join('\n');
  if (updated !== text) writeFileSync(path, updated);
}

// 1. Prerequisites
step('Checking prerequisites');
const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 20) fail(`Node ${process.versions.node} is too old. Install Node 20 or newer (22 recommended).`);
const pnpmVersion = run('pnpm', ['--version'], { capture: true });
if (!pnpmVersion.ok) fail('pnpm was not found. Run: corepack enable   (or: npm install -g pnpm@9.15.0)');
const docked = checkDocker();
if (!docked.ok) fail(docked.message);
console.log(`Node ${process.versions.node}, pnpm ${pnpmVersion.stdout.trim()}, Docker running`);

// 2. Environment files
step('Writing .env files');
const example = readFileSync(ENV_EXAMPLE_PATH, 'utf8');
const rootAdded = writeMerged(ENV_PATH, example, {
  ...parseEnv(example),
  BETTER_AUTH_SECRET: generateSecret(),
});
applyPostgresPort(ENV_PATH);
console.log(rootAdded.length > 0 ? `.env: added ${rootAdded.join(', ')}` : '.env: unchanged');
const webExamplePath = resolve(ROOT, 'apps/web/.env.example');
const webAdded = writeMerged(
  WEB_ENV_PATH,
  existsSync(webExamplePath) ? readFileSync(webExamplePath, 'utf8') : '',
  { NEXTAUTH_SECRET: generateSecret() },
);
console.log(
  webAdded.length > 0 ? `apps/web/.env.local: added ${webAdded.join(', ')}` : 'apps/web/.env.local: unchanged',
);
// Database targets come from the .env file and defaults only, never from the shell.
const env = readEnvFile();
const urls = databaseUrls(env);
const refusal = assertLocalDatabaseUrl(urls.dev) ?? assertLocalDatabaseUrl(urls.test);
if (refusal) fail(refusal);
const devName = databaseName(urls.dev);
const testName = databaseName(urls.test);
const port = postgresPort(env);

// 3. Port conflict
if (await hasPortConflict(port)) fail(portConflictMessage(port));

// 4. Postgres
step('Starting Postgres');
const up = docker(['compose', 'up', '-d', 'postgres']);
if (!up.ok) {
  fail(`Could not start Postgres.\n${up.stderr.trim()}`);
}
if (!(await waitForPostgres())) fail('Postgres did not become healthy within 60 seconds. Run: docker compose logs postgres');
console.log('Postgres is healthy');

// 5. Test database (a volume from before the init script lacks it)
if (databaseExists('aipass_test')) {
  console.log('aipass_test exists');
} else {
  const created = psql('CREATE DATABASE aipass_test');
  if (!created.ok) fail(`Could not create aipass_test.\n${created.stderr.trim()}`);
  console.log('Created aipass_test');
}

// 6. Prisma client, workspace builds, migrations
step('Generating the Prisma client and building workspace packages');
if (!run('pnpm', ['--filter', '@ai-pass/db', 'generate']).ok) fail('prisma generate failed.');
if (!run('pnpm', ['turbo', 'run', 'build', '--filter=@ai-pass/api-server...']).ok) {
  fail('Building the workspace packages failed.');
}
step('Applying migrations');
for (const [name, url] of [[devName, urls.dev], [testName, urls.test]]) {
  console.log(`-- ${name}`);
  if (!migrateDeploy(url).ok) fail(`Migrations failed for ${name}.`);
}

// 7. Seed
step(`Seeding ${devName}`);
const seed = run('pnpm', ['--filter', '@ai-pass/api-server', 'seed'], {
  env: {
    DATABASE_URL: urls.dev,
    APP_ENV: env.APP_ENV,
    BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
  },
});
if (!seed.ok) fail('Seeding failed.');

// 8. Done
console.log('\nLocal environment is ready.');
printAccounts(env.SEED_PASSWORD || 'local-test-password-2026');
console.log('\nNext: pnpm dev:api     (then pnpm local:doctor to check everything)');

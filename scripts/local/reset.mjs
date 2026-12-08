// Drops and recreates the dev database (aipass_dev), then reloads the seed data. Never touches aipass_test.
import {
  checkDocker,
  assertLocalDatabaseUrl,
  databaseName,
  databaseUrls,
  fail,
  migrateDeploy,
  psql,
  readEnvFile,
  run,
  waitForPostgres,
} from './lib.mjs';

if (!process.argv.includes('--yes')) {
  console.log(
    'This will delete all data in aipass_dev and reload the seed data. Run again with --yes to continue.',
  );
  process.exit(0);
}

const docked = checkDocker();
if (!docked.ok) fail(docked.message);
if (!(await waitForPostgres(10_000))) fail('Postgres is not running. Run: pnpm local:setup');

// The database comes from the .env file and defaults only, never from the shell.
const env = readEnvFile();
const urls = databaseUrls(env);
const refusal = assertLocalDatabaseUrl(urls.dev);
if (refusal) fail(refusal);
const devName = databaseName(urls.dev);

console.log(`Dropping and recreating ${devName}...`);
const dropped = psql(`DROP DATABASE IF EXISTS ${devName} WITH (FORCE)`);
if (!dropped.ok) fail(`Could not drop ${devName}.
${dropped.stderr.trim()}`);
const created = psql(`CREATE DATABASE ${devName}`);
if (!created.ok) fail(`Could not create ${devName}.
${created.stderr.trim()}`);

if (!migrateDeploy(urls.dev).ok) fail('Migrations failed.');
const seed = run('pnpm', ['--filter', '@ai-pass/api-server', 'seed'], {
  env: {
    DATABASE_URL: urls.dev,
    APP_ENV: env.APP_ENV,
    BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
  },
});
if (!seed.ok) fail('Seeding failed.');
console.log(`${devName} was reset and reseeded.`);

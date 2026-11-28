// Drops and recreates aipass_dev, then reloads the seed data. Never touches aipass_test.
import {
  checkDocker,
  databaseUrls,
  fail,
  loadEnv,
  migrateDeploy,
  psql,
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

const env = loadEnv();
const urls = databaseUrls(env);

console.log('Dropping and recreating aipass_dev...');
const terminate = psql(
  "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='aipass_dev' AND pid <> pg_backend_pid()",
);
if (!terminate.ok) fail(`Could not close connections to aipass_dev.\n${terminate.stderr.trim()}`);
const dropped = psql('DROP DATABASE IF EXISTS aipass_dev');
if (!dropped.ok) fail(`Could not drop aipass_dev.\n${dropped.stderr.trim()}`);
const created = psql('CREATE DATABASE aipass_dev');
if (!created.ok) fail(`Could not create aipass_dev.\n${created.stderr.trim()}`);

if (!migrateDeploy(urls.dev).ok) fail('Migrations failed.');
const seed = run('pnpm', ['--filter', '@ai-pass/api-server', 'seed'], {
  env: {
    DATABASE_URL: urls.dev,
    APP_ENV: env.APP_ENV || 'local',
    BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
  },
});
if (!seed.ok) fail('Seeding failed.');
console.log('aipass_dev was reset and reseeded.');

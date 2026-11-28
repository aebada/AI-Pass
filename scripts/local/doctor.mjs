// Checks the local environment and prints a one-line fix for each problem.
import { existsSync } from 'node:fs';
import {
  ENV_PATH,
  checkDocker,
  composePostgresRunning,
  databaseExists,
  databaseUrls,
  isPortOpen,
  loadEnv,
  portConflictMessage,
  postgresPort,
  readEnvFile,
  run,
} from './lib.mjs';

let failures = 0;
const ok = (text) => console.log(`✓ ${text}`);
const warn = (text, fix) => console.log(`! ${text}\n    ${fix}`);
const bad = (text, fix) => {
  failures += 1;
  console.log(`✗ ${text}\n    Fix: ${fix}`);
};
const info = (text) => console.log(`- ${text}`);

// Docker
const docked = checkDocker();
if (docked.ok) ok('Docker is running');
else bad('Docker is not available', docked.message);

// Node
const nodeMajor = Number(process.versions.node.split('.')[0]);
if (nodeMajor < 20) bad(`Node ${process.versions.node} is too old`, 'Install Node 20 or newer (22 recommended).');
else if (nodeMajor < 22) {
  warn(`Node ${process.versions.node} works, but 22 is recommended`, 'Install Node 22 (nvm install 22).');
} else ok(`Node ${process.versions.node}`);

// pnpm
const pnpm = run('pnpm', ['--version'], { capture: true });
const pnpmVersion = pnpm.stdout.trim();
if (!pnpm.ok) bad('pnpm was not found', 'Run: corepack enable');
else if (/^9\.15\./.test(pnpmVersion)) ok(`pnpm ${pnpmVersion}`);
else bad(`pnpm ${pnpmVersion} (expected 9.15.x)`, 'Run: corepack enable   (the repo pins pnpm@9.15.0)');

// .env
const fileEnv = readEnvFile();
if (existsSync(ENV_PATH) && (fileEnv.BETTER_AUTH_SECRET ?? '').trim() !== '') {
  ok('.env present with BETTER_AUTH_SECRET');
} else {
  bad('.env is missing or has an empty BETTER_AUTH_SECRET', 'Run: pnpm local:setup');
}

// Postgres
const env = loadEnv();
const port = postgresPort(env);
let postgresUp = false;
if (!docked.ok) {
  info('Postgres checks skipped (Docker is not available)');
} else if (composePostgresRunning()) {
  postgresUp = await isPortOpen(port);
  if (postgresUp) ok(`Postgres is reachable on port ${port}`);
  else bad(`Postgres container is running but port ${port} is not reachable`, 'Run: docker compose restart postgres');
} else if (await isPortOpen(port)) {
  bad(`Port ${port} is in use by something other than this project's Postgres`, portConflictMessage(port));
} else {
  bad(`Postgres is not running (port ${port})`, 'Run: pnpm local:setup');
}

// Databases and migrations
if (postgresUp) {
  const urls = databaseUrls(fileEnv);
  for (const [name, url] of [['aipass_dev', urls.dev], ['aipass_test', urls.test]]) {
    if (!databaseExists(name)) {
      bad(`Database ${name} does not exist`, 'Run: pnpm local:setup');
      continue;
    }
    ok(`Database ${name} exists`);
    const status = run('pnpm', ['--filter', '@ai-pass/db', 'migrate:status'], {
      capture: true,
      env: { DATABASE_URL: url },
    });
    if (status.ok) ok(`Migrations up to date for ${name}`);
    else bad(`Migrations are not up to date for ${name}`, 'Run: pnpm local:setup');
  }
}

// API (information only)
const apiPort = env.API_PORT || '4000';
try {
  const response = await fetch(`http://localhost:${apiPort}/api/v1/health`, {
    signal: AbortSignal.timeout(2000),
  });
  info(`API is running on port ${apiPort} (health: HTTP ${response.status})`);
} catch {
  info(`API is not running on port ${apiPort} (start it with: pnpm dev:api)`);
}

console.log(failures === 0 ? '\nAll checks passed.' : `\n${failures} check(s) failed.`);
process.exit(failures === 0 ? 0 : 1);

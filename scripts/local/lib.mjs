// Shared helpers for the local commands. Node only, no shell scripts, so the
// same commands work on Windows, macOS and Linux.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import net from 'node:net';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const ENV_PATH = resolve(ROOT, '.env');
export const ENV_EXAMPLE_PATH = resolve(ROOT, '.env.example');
export const WEB_ENV_PATH = resolve(ROOT, 'apps/web/.env.local');

export const MSG_DOCKER_NOT_RUNNING = 'Start Docker Desktop and try again.';
export const MSG_DOCKER_NOT_INSTALLED =
  'Install Docker Desktop: https://www.docker.com/products/docker-desktop/';

export function portConflictMessage(port) {
  return `Port ${port} is already in use (another Postgres?). Set POSTGRES_PORT in .env to a free port, e.g. 5433, and run pnpm local:setup again.`;
}

// ---- pure helpers ---------------------------------------------------------

// `sk-...`, `sk-ant-...` and similar template placeholders count as empty.
const PLACEHOLDER = /^sk-[\w-]*\.\.\.$/;

function isBlank(value) {
  const v = value.trim();
  return v === '' || PLACEHOLDER.test(v);
}

/**
 * Keeps every existing non-empty value, appends missing keys, and fills keys
 * that are empty or `sk-...` placeholders only when the default has a value.
 * Comments and blank lines pass through unchanged.
 */
export function mergeEnv(existingText, defaults) {
  const added = [];
  const seen = new Set();
  const lines = existingText.split('\n').map((line) => {
    const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*?)(\r?)$/.exec(line);
    if (!match) return line;
    const [, key, value, cr] = match;
    seen.add(key);
    const fallback = defaults[key];
    if (isBlank(value) && fallback !== undefined && !isBlank(fallback)) {
      added.push(key);
      return `${key}=${fallback}${cr}`;
    }
    return line;
  });
  let text = lines.join('\n');
  const missing = Object.keys(defaults).filter((key) => !seen.has(key));
  if (missing.length > 0) {
    if (text !== '' && !text.endsWith('\n')) text += '\n';
    text += missing.map((key) => `${key}=${defaults[key]}`).join('\n') + '\n';
    added.push(...missing);
  }
  return { text, added };
}

export function generateSecret() {
  return randomBytes(32).toString('base64');
}

export function withPort(url, port) {
  const parsed = new URL(url);
  parsed.port = String(port);
  return parsed.toString();
}

export function classifyDockerError(stderr) {
  const text = String(stderr);
  if (
    /failed to connect to the docker API|dockerDesktopLinuxEngine|Cannot connect to the Docker daemon/i.test(
      text,
    )
  ) {
    return 'not-running';
  }
  if (/is not recognized|command not found|spawnSync docker ENOENT/i.test(text)) {
    return 'not-installed';
  }
  return 'other';
}

/** Parses KEY=VALUE lines. */
export function parseEnv(text) {
  const out = {};
  for (const line of text.split('\n')) {
    const match = /^([A-Za-z_][A-Za-z0-9_]*)=(.*?)\r?$/.exec(line);
    if (match) out[match[1]] = match[2];
  }
  return out;
}

// ---- process helpers ------------------------------------------------------

export function readEnvFile(path = ENV_PATH) {
  return existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {};
}

/** Root .env values; real environment variables take precedence. */
export function loadEnv() {
  const fromProcess = Object.fromEntries(
    Object.entries(process.env).filter(([, value]) => value !== undefined),
  );
  return { ...readEnvFile(), ...fromProcess };
}

export function run(command, args, { env = {}, capture = false } = {}) {
  // pnpm is a .cmd shim on Windows and needs a shell; docker and node do not.
  const shell = process.platform === 'win32' && command === 'pnpm';
  const result = spawnSync(command, args, {
    cwd: ROOT,
    env: Object.fromEntries(
      Object.entries({ ...process.env, ...env }).filter(([, value]) => value !== undefined),
    ),
    shell,
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'inherit',
  });
  return {
    ok: result.status === 0,
    status: result.status ?? 1,
    stdout: result.stdout ?? '',
    stderr: `${result.stderr ?? ''}${result.error ? String(result.error.message) : ''}`,
  };
}

export function docker(args, options = {}) {
  return run('docker', args, { capture: true, ...options });
}

/** Returns { ok: true } or { ok: false, kind, message } for the Docker daemon. */
export function checkDocker() {
  const result = docker(['info', '--format', '{{.ServerVersion}}']);
  if (result.ok) return { ok: true };
  const kind = classifyDockerError(result.stderr);
  const message =
    kind === 'not-installed'
      ? MSG_DOCKER_NOT_INSTALLED
      : kind === 'not-running'
        ? MSG_DOCKER_NOT_RUNNING
        : `Docker failed: ${result.stderr.trim().split('\n')[0]}`;
  return { ok: false, kind, message };
}

export function postgresPort(env = loadEnv()) {
  return env.POSTGRES_PORT || '5432';
}

export function isPortOpen(port, host = '127.0.0.1', timeoutMs = 1000) {
  return new Promise((resolvePromise) => {
    const socket = net.connect({ port: Number(port), host });
    const done = (open) => {
      socket.destroy();
      resolvePromise(open);
    };
    socket.setTimeout(timeoutMs, () => done(false));
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });
}

/** True when this compose project's postgres container is running. */
export function composePostgresRunning() {
  const result = docker(['compose', 'ps', '--status', 'running', '-q', 'postgres']);
  return result.ok && result.stdout.trim() !== '';
}

/** Something other than our own container is listening on the Postgres port. */
export async function hasPortConflict(port) {
  if (composePostgresRunning()) return false;
  return isPortOpen(port);
}

export function psql(sql, database = 'postgres') {
  return docker([
    'compose', 'exec', '-T', 'postgres', 'psql', '-U', 'aipass', '-d', database, '-tA', '-c', sql,
  ]);
}

export function databaseExists(name) {
  const result = psql(`SELECT 1 FROM pg_database WHERE datname='${name}'`);
  return result.ok && result.stdout.trim() === '1';
}

// On first start the Postgres image runs its init scripts on a temporary server
// that only listens on the Unix socket, then restarts. Checking over TCP waits
// for the real server, so the next command doesn't hit the restart.
export async function waitForPostgres(timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (docker(['compose', 'exec', '-T', 'postgres', 'pg_isready', '-h', '127.0.0.1', '-U', 'aipass']).ok) return true;
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

/**
 * Connection URLs for both databases, with POSTGRES_PORT applied. Built from
 * the .env file values and the built-in defaults only: an exported
 * DATABASE_URL in the shell must never become the migrate or seed target.
 */
export function databaseUrls(fileEnv = readEnvFile()) {
  const port = postgresPort(fileEnv);
  return {
    dev: withPort(
      fileEnv.DATABASE_URL || 'postgresql://aipass:aipass@localhost:5432/aipass_dev',
      port,
    ),
    test: withPort(
      fileEnv.TEST_DATABASE_URL || 'postgresql://aipass:aipass@localhost:5432/aipass_test',
      port,
    ),
  };
}

const LOCAL_DATABASE_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'postgres']);

/** True only when the URL points at this machine or the compose `postgres` service. */
export function isLocalDatabaseHost(databaseUrl) {
  try {
    return LOCAL_DATABASE_HOSTS.has(new URL(databaseUrl).hostname);
  } catch {
    return false;
  }
}

/** Returns null when the URL is a local database, otherwise a one-line refusal. */
export function assertLocalDatabaseUrl(databaseUrl) {
  if (isLocalDatabaseHost(databaseUrl)) return null;
  let host = 'unknown';
  try {
    host = new URL(databaseUrl).hostname || host;
  } catch {
    // keep "unknown"
  }
  return `Refusing to run: the database host "${host}" is not localhost, 127.0.0.1, ::1 or postgres.`;
}

/** The database name in a URL; only plain identifiers are accepted (it goes into SQL). */
export function databaseName(databaseUrl) {
  const name = decodeURIComponent(new URL(databaseUrl).pathname.replace(/^\//, ''));
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    throw new Error(`Unsupported database name "${name}" in ${new URL(databaseUrl).hostname} URL`);
  }
  return name;
}

export function migrateDeploy(databaseUrl) {
  return run('pnpm', ['--filter', '@ai-pass/db', 'migrate:deploy'], {
    env: { DATABASE_URL: databaseUrl },
  });
}

export function fail(message) {
  console.error(`\n${message}`);
  process.exit(1);
}

export const SEED_ACCOUNTS = [
  ['Acme Test Co', 'owner@acme.test', 'owner'],
  ['Acme Test Co', 'admin@acme.test', 'admin'],
  ['Acme Test Co', 'member@acme.test', 'member'],
  ['Globex Test Co', 'owner@globex.test', 'owner'],
  ['Globex Test Co', 'member@globex.test', 'member'],
];

export function printAccounts(password) {
  console.log('\nSeed accounts (same password for all):');
  console.log(`  password: ${password}`);
  for (const [org, email, role] of SEED_ACCOUNTS) {
    console.log(`  ${org.padEnd(15)} ${email.padEnd(20)} ${role}`);
  }
}

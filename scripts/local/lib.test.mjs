import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  assertLocalDatabaseUrl,
  classifyDockerError,
  databaseName,
  databaseUrls,
  generateSecret,
  isLocalDatabaseHost,
  mergeEnv,
  withPort,
} from './lib.mjs';

test('mergeEnv keeps existing values and appends missing keys', () => {
  const existing = 'DATABASE_URL=postgres://x\nBETTER_AUTH_SECRET=keep';
  const { text, added } = mergeEnv(existing, { BETTER_AUTH_SECRET: 'new', APP_ENV: 'local' });
  assert.match(text, /^BETTER_AUTH_SECRET=keep$/m);
  assert.match(text, /^APP_ENV=local$/m);
  assert.doesNotMatch(text, /BETTER_AUTH_SECRET=new/);
  assert.deepEqual(added, ['APP_ENV']);
});

test('mergeEnv fills empty values and placeholders', () => {
  const empty = mergeEnv('BETTER_AUTH_SECRET=\n', { BETTER_AUTH_SECRET: 'generated' });
  assert.match(empty.text, /^BETTER_AUTH_SECRET=generated$/m);
  assert.ok(empty.added.includes('BETTER_AUTH_SECRET'));

  const placeholder = mergeEnv('OPENAI_API_KEY=sk-...\n', { OPENAI_API_KEY: 'sk-real' });
  assert.match(placeholder.text, /^OPENAI_API_KEY=sk-real$/m);
});

test('mergeEnv leaves a placeholder alone when the default is empty', () => {
  const { text, added } = mergeEnv('OPENAI_API_KEY=sk-...\n', { OPENAI_API_KEY: '' });
  assert.match(text, /^OPENAI_API_KEY=sk-\.\.\.$/m);
  assert.deepEqual(added, []);
});

test('mergeEnv keeps comments and blank lines unchanged', () => {
  const existing = '# header\n\nFOO=1\n  # indented comment\nBAR=2\n';
  const { text } = mergeEnv(existing, { BAZ: '3' });
  assert.ok(text.startsWith(existing));
  assert.match(text, /^BAZ=3$/m);
});

test('mergeEnv does not change an unchanged file', () => {
  const existing = 'A=1\nB=2\n';
  const { text, added } = mergeEnv(existing, { A: '9', B: '8' });
  assert.equal(text, existing);
  assert.deepEqual(added, []);
});

test('withPort swaps the port of a URL', () => {
  const url = withPort('postgresql://aipass:aipass@localhost:5432/aipass_test', '5433');
  assert.ok(url.endsWith('@localhost:5433/aipass_test'));
});

test('classifyDockerError recognises the common failures', () => {
  assert.equal(
    classifyDockerError('failed to connect to the docker API at npipe:////./pipe/x'),
    'not-running',
  );
  assert.equal(classifyDockerError('open //./pipe/dockerDesktopLinuxEngine: nope'), 'not-running');
  assert.equal(
    classifyDockerError("'docker' is not recognized as an internal or external command"),
    'not-installed',
  );
  assert.equal(classifyDockerError('bash: docker: command not found'), 'not-installed');
  assert.equal(classifyDockerError('something else'), 'other');
});

test('generateSecret returns 32 random bytes as base64', () => {
  const a = generateSecret();
  assert.equal(Buffer.from(a, 'base64').length, 32);
  assert.notEqual(a, generateSecret());
});

test('databaseUrls uses built-in defaults and the port from the env file values', () => {
  const urls = databaseUrls({ POSTGRES_PORT: '5433' });
  assert.equal(urls.dev, 'postgresql://aipass:aipass@localhost:5433/aipass_dev');
  assert.equal(urls.test, 'postgresql://aipass:aipass@localhost:5433/aipass_test');
});

test('databaseUrls never reads DATABASE_URL or TEST_DATABASE_URL from the process environment', () => {
  const keys = ['DATABASE_URL', 'TEST_DATABASE_URL', 'POSTGRES_PORT'];
  const saved = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
  process.env.DATABASE_URL = 'postgresql://u:p@prod.example.com:5432/app';
  process.env.TEST_DATABASE_URL = 'postgresql://u:p@prod.example.com:5432/app_test';
  process.env.POSTGRES_PORT = '6543';
  try {
    for (const urls of [databaseUrls(), databaseUrls({})]) {
      assert.doesNotMatch(urls.dev, /example\.com/);
      assert.doesNotMatch(urls.test, /example\.com/);
      assert.doesNotMatch(urls.dev, /6543/);
    }
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key];
      else process.env[key] = saved[key];
    }
  }
});

test('databaseUrls honours URLs written in the env file values', () => {
  const urls = databaseUrls({ DATABASE_URL: 'postgresql://a:b@localhost:5432/my_dev' });
  assert.equal(databaseName(urls.dev), 'my_dev');
});

test('isLocalDatabaseHost allows only localhost, 127.0.0.1, ::1 and postgres', () => {
  for (const host of ['localhost', '127.0.0.1', '[::1]', 'postgres']) {
    assert.equal(isLocalDatabaseHost(`postgresql://u:p@${host}:5432/db`), true, host);
  }
  for (const url of [
    'postgresql://u:p@db.example.com:5432/db',
    'postgresql://u:p@10.0.0.5/db',
    'postgresql://u:p@localhost.evil.com/db',
    'not a url',
    '',
  ]) {
    assert.equal(isLocalDatabaseHost(url), false, url);
  }
});

test('assertLocalDatabaseUrl returns a one-line refusal without credentials', () => {
  assert.equal(assertLocalDatabaseUrl('postgresql://u:p@localhost:5432/db'), null);
  const message = assertLocalDatabaseUrl('postgresql://u:secretpw@db.example.com:5432/db');
  assert.match(message, /^Refusing to run: .*db\.example\.com/);
  assert.doesNotMatch(message, /secretpw|\n/);
});

test('databaseName extracts a name and rejects unsafe ones', () => {
  assert.equal(databaseName('postgresql://u:p@localhost:5432/aipass_dev'), 'aipass_dev');
  assert.throws(() => databaseName('postgresql://u:p@localhost:5432/a%22b'), /database name/i);
});

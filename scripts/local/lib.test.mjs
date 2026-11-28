import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyDockerError, generateSecret, mergeEnv, withPort } from './lib.mjs';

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

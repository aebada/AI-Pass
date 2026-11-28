// Starts the optional Ollama container and pulls a small instruction model.
import { checkDocker, fail, loadEnv, run } from './lib.mjs';

const MODEL = 'qwen2.5:0.5b-instruct';

const docked = checkDocker();
if (!docked.ok) fail(docked.message);

console.log('Starting Ollama...');
if (!run('docker', ['compose', '--profile', 'ai', 'up', '-d', 'ollama']).ok) fail('Could not start Ollama.');
console.log(`Pulling ${MODEL} (a few hundred MB on first run)...`);
if (!run('docker', ['compose', '--profile', 'ai', 'exec', 'ollama', 'ollama', 'pull', MODEL]).ok) {
  fail(`Could not pull ${MODEL}.`);
}

const port = loadEnv().OLLAMA_PORT || '11434';
console.log('\nOllama is ready. Use this in .env:');
console.log(`  LOCAL_PROVIDER_URL=http://localhost:${port}/v1`);
console.log(`  model: ${MODEL}`);

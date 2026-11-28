import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { disconnectPrisma } from '@ai-pass/db';
import { config } from 'dotenv';
import { LOCAL_SEED_PASSWORD } from '../local-defaults.js';
import { seedLocalData } from './seed.js';

// Same root .env as main.ts (src/seed and dist/seed are one level deeper, so
// one more `..`); existing environment variables win.
config({
  path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../../.env'),
  override: false,
});

try {
  const { created } = await seedLocalData({
    password: process.env.SEED_PASSWORD ?? LOCAL_SEED_PASSWORD,
  });
  console.log(`users created: ${created.users}`);
  console.log(`organizations created: ${created.organizations}`);
  console.log(`workspaces created: ${created.workspaces}`);
  console.log(`tools created: ${created.tools}`);
  console.log(`knowledge bases created: ${created.knowledgeBases}`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await disconnectPrisma();
}

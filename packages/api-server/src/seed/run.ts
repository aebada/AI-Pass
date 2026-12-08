import '../load-env.js';
import { disconnectPrisma } from '@ai-pass/db';
import { LOCAL_SEED_PASSWORD } from '../local-defaults.js';
import { assertLocalDatabase } from './guard.js';
import { seedLocalData } from './seed.js';

try {
  assertLocalDatabase(process.env.DATABASE_URL);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}

try {
  const { created } = await seedLocalData({
    password: process.env.SEED_PASSWORD ?? LOCAL_SEED_PASSWORD,
  });
  console.log(`users created: ${created.users}`);
  console.log(`organizations created: ${created.organizations}`);
  console.log(`workspaces created: ${created.workspaces}`);
  console.log(`tools created: ${created.tools}`);
  console.log(`knowledge bases created: ${created.knowledgeBases}`);
  console.log(`agents created: ${created.agents}`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await disconnectPrisma();
}

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

// One .env at the repository root; existing environment variables win, so CI
// needs no .env file.
config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env'), override: false });

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL ?? '',
      APP_ENV: 'test',
      BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET ?? 'integration-test-secret-value',
      BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? 'http://localhost:4000',
      AUTH_TRUSTED_ORIGINS: process.env.AUTH_TRUSTED_ORIGINS ?? 'http://localhost:3000',
      AUTH_DISABLE_RATE_LIMIT: 'true',
    },
    testTimeout: 30000,
    hookTimeout: 30000,
    fileParallelism: false,
  },
});

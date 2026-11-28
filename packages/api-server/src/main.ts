import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import { startApiServer } from './index.js';
import { assertSafeConfig } from './startup-checks.js';

// One .env at the repository root; existing environment variables win, so
// Docker and CI values are never overridden.
config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env'), override: false });

assertSafeConfig();
startApiServer();

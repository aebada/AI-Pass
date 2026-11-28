import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';

// Side-effect module: import it before anything that reads process.env at load
// time (ES imports are hoisted, so loading .env inline in main.ts is too late).
// One .env at the repository root (src and dist are both one level below the
// package root); existing environment variables win, so Docker and CI values
// are never overridden.
config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env'), override: false });

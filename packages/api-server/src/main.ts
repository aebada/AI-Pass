// Must stay the first import: it loads the root .env before index.ts runs.
import './load-env.js';
import { startApiServer } from './index.js';
import { assertSafeConfig } from './startup-checks.js';

assertSafeConfig();
startApiServer();

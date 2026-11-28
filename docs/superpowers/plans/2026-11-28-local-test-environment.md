# Local Test Environment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Every developer and tester can run AI-Pass locally, with shared seed accounts, a fake AI model and a separate test database, without any hosted server.

**Architecture:**
- Postgres (two databases) and optional Ollama run in Docker. Developers run the API and web app on the host with live reload.
- A `local` stage of `Dockerfile.api`, under the compose profile `app`, gives testers the API with no Node install.
- One `APP_ENV` switch, defaulting to `production` when missing, gates every development-only feature: the seed, the fake model, relaxed rate limits and the fixed local secrets.

**Tech Stack:** pnpm 9.15 + Turborepo, TypeScript (ESM), Express `api-server`, Better Auth 1.7.2, Prisma 7 + Postgres 16, Vitest + Supertest, Docker Compose v2, Node `.mjs` scripts with `node:test`, Postman collection (run in CI with Newman).

**Spec:** `D:\_Intenship\specs\2026-11-28-local-test-environment-design.md`. Task 0 copies it into the repo as `docs/superpowers/specs/2026-11-28-local-test-environment-design.md`.

**Base:** `origin/dev` of `abdqassar293/AI-Pass-project` at `172f2b4`. All package paths below are from `dev`'s grouped layout (`packages/platform/*`, `packages/reasoning/*`).

## Global Constraints

- `APP_ENV` ∈ `local | test | staging | production`. Missing or unknown counts as `production`. Development-only behaviour checks `APP_ENV`, never `NODE_ENV`.
- Databases `aipass_dev` and `aipass_test` on one Postgres 16 container. User `aipass`, password `aipass`.
- Default ports: Postgres 5432, API 4000, web 3000, Ollama 11434. Each can be overridden with `POSTGRES_PORT`, `API_PORT`, `WEB_PORT`, `OLLAMA_PORT`.
- Seed accounts:
  - Acme Test Co: `owner@acme.test` (owner), `admin@acme.test` (admin), `member@acme.test` (member). Workspaces "Support" (everyone) and "Finance" (owner and admin).
  - Globex Test Co: `owner@globex.test` (owner), `member@globex.test` (member). Workspace "Operations".
- One password for all seed accounts, from `SEED_PASSWORD`. Local default: `local-test-password-2026`.
- Fixed local-only auth secret, used in compose and in code: `local-only-auth-secret-do-not-use-in-production`.
- `engines.node` stays `>=20`. `local:doctor` warns below Node 22 and fails below 20. `packageManager` stays `pnpm@9.15.0`.
- Developer-facing scripts are Node `.mjs`, never bash. The only shell script is the container entrypoint, which runs inside Linux.
- The production stage of `Dockerfile.api` keeps `NODE_ENV=production` and its `CMD`, and must stay the **last** stage so a plain `docker build` still produces it.
- No real API key or real secret is committed.

## Review Focus

1. **An old Postgres volume has no `aipass_test`.** Init scripts only run on an empty volume, so `local:setup` must create the test database when it's missing. Test owned by Task 7.
2. **Port 5432 is already taken by a locally installed Postgres** (this machine has PostgreSQL 14 installed). `local:doctor` and `local:setup` must name the conflict and say to set `POSTGRES_PORT`, not fail with a connection error. Owned by Task 7.
3. **Docker Desktop isn't running.** Setup and doctor must stop with "Start Docker Desktop and try again", not a stack trace. Owned by Task 7.
4. **The seed is re-run after a tester changed data.** It recreates missing seed records, never overwrites or deletes changed ones; reset restores everything. Owned by Task 5.
5. **A `.sh` file checked out on Windows with CRLF line endings breaks the Linux container.** Force LF via `.gitattributes`. Owned by Task 6.

---

### Task 0: Branch and spec

**Files:**
- Create: `docs/superpowers/specs/2026-11-28-local-test-environment-design.md` (copy of the spec)

- [ ] **Step 1:** From `D:\_Intenship\AI-Pass-project`, create a worktree so the checked-out `main` (which has local changes) isn't touched:
  `git fetch origin` then `git worktree add ../AI-Pass-local-env -b feat/local-test-environment origin/dev`
- [ ] **Step 2:** In the worktree, run `pnpm install`.
  Expected: install finishes with no errors.
- [ ] **Step 3:** Copy the spec into `docs/superpowers/specs/` and commit: `docs: add local test environment design`.

---

### Task 1: `APP_ENV` helper

**Files:**
- Create: `packages/platform/shared/src/app-env.ts`, `packages/platform/shared/src/app-env.test.ts`, `packages/platform/shared/vitest.config.ts`
- Modify: `packages/platform/shared/src/index.ts` (re-export), `packages/platform/shared/package.json` (add `"test": "vitest run"` and `vitest` as a devDependency at the version `api-server` uses)

**Interfaces:**
- Produces:
  - `type AppEnv = 'local' | 'test' | 'staging' | 'production'`
  - `getAppEnv(env?: Record<string, string | undefined>): AppEnv`
  - `isDevelopmentEnv(env?: Record<string, string | undefined>): boolean` (true only for `local` and `test`)
  - The `env` argument defaults to `process.env`. When `process` is undefined (a browser bundle), the result is `'production'`.

- [ ] **Step 1: Write failing tests** in `app-env.test.ts`:
  - `getAppEnv({ APP_ENV: 'local' })` is `'local'`; likewise for `'test'` and `'staging'`.
  - `getAppEnv({})` is `'production'`.
  - `getAppEnv({ APP_ENV: 'LOCAL' })` is `'production'`, because only exact lowercase values count.
  - `getAppEnv({ APP_ENV: 'dev' })` is `'production'`.
  - `isDevelopmentEnv({ APP_ENV: 'local' })` and `isDevelopmentEnv({ APP_ENV: 'test' })` are `true`.
  - `isDevelopmentEnv({ APP_ENV: 'staging' })` and `isDevelopmentEnv({})` are `false`.
- [ ] **Step 2:** Run `pnpm --filter @ai-pass/shared test`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement both functions in `app-env.ts` and re-export them from `index.ts`.
- [ ] **Step 4:** Run `pnpm --filter @ai-pass/shared test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(shared): add APP_ENV helper that defaults to production`.

---

### Task 2: Tests can only wipe a `_test` database

**Files:**
- Create: `packages/platform/db/src/test-guard.ts`, `packages/platform/db/src/test-guard.test.ts`, `packages/platform/db/vitest.config.ts`
- Modify:
  - `packages/platform/db/src/index.ts` (export the guard)
  - `packages/platform/db/package.json` (add `"test": "vitest run"` and a `vitest` devDependency)
  - `packages/api-server/src/__tests__/support.ts` (`resetDatabase` calls the guard first)
  - `packages/api-server/vitest.config.ts`
  - `turbo.json` (`test.env` adds `TEST_DATABASE_URL` and `APP_ENV`)
  - `.github/workflows/ci.yml` (job env adds `APP_ENV: test`)

**Interfaces:**
- Produces:
  - `databaseNameFromUrl(url: string): string` (the URL path without the leading `/`)
  - `assertTestDatabase(url?: string): void` (defaults to `process.env.DATABASE_URL`)
  - It throws `Error('Refusing to reset database "<name>": automated tests only run against a database whose name ends in _test')` unless the name ends in `_test`. A missing URL throws `Error('DATABASE_URL is not set')`.

- [ ] **Step 1: Write failing tests** in `test-guard.test.ts`:
  - `databaseNameFromUrl('postgresql://aipass:aipass@localhost:5432/aipass_test')` is `'aipass_test'`.
  - `databaseNameFromUrl(...)` ignores query strings: `.../aipass_test?schema=public` gives `'aipass_test'`.
  - `assertTestDatabase('postgresql://u:p@h:5432/aipass_test')` doesn't throw.
  - `assertTestDatabase('postgresql://u:p@h:5432/aipass_dev')` throws, and the message contains `"aipass_dev"`.
  - `assertTestDatabase('postgresql://u:p@h:5432/test_aipass')` throws.
- [ ] **Step 2:** Run `pnpm --filter @ai-pass/db test`. Expected: FAIL.
- [ ] **Step 3:** Implement the guard. Call `assertTestDatabase()` as the first line of `resetDatabase()` in `support.ts`.
- [ ] **Step 4: Point the API tests at the test database.** In `packages/api-server/vitest.config.ts`:
  - load the root `.env` with `dotenv` (`override: false`, path resolved like `packages/platform/db/prisma.config.ts` does);
  - set `env.DATABASE_URL` to `process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL`;
  - set `env.APP_ENV = 'test'`.

  Add `dotenv` to api-server's devDependencies, at the version `@ai-pass/db` uses.
- [ ] **Step 5:** Run `pnpm --filter @ai-pass/db test`. Expected: PASS. Then run `pnpm --filter @ai-pass/api-server test` with `DATABASE_URL` set to an `aipass_dev` URL and no `TEST_DATABASE_URL`. Expected: the database suites fail with the "Refusing to reset database" message, and nothing is truncated.
- [ ] **Step 6:** Commit: `feat(db): refuse to reset any database not named *_test`.

---

### Task 3: Production safety checks and a working `dev:api`

**Files:**
- Create: `packages/api-server/src/local-defaults.ts`, `packages/api-server/src/startup-checks.ts`, `packages/api-server/src/startup-checks.test.ts`
- Modify:
  - `packages/api-server/src/main.ts`
  - `packages/api-server/package.json` (`dev` becomes `tsx watch src/main.ts`; add `dotenv` to dependencies)
  - `packages/platform/auth-core/src/server/auth.ts` (rate-limit switch)

**Interfaces:**
- Consumes: `isDevelopmentEnv` (Task 1).
- Produces:
  - `LOCAL_ONLY_AUTH_SECRET = 'local-only-auth-secret-do-not-use-in-production'`
  - `LOCAL_SEED_PASSWORD = 'local-test-password-2026'`
  - `assertSafeConfig(env?: Record<string, string | undefined>): void` (defaults to `process.env`)

- [ ] **Step 1: Write failing tests** in `startup-checks.test.ts`:
  - `assertSafeConfig({ APP_ENV: 'local', BETTER_AUTH_SECRET: LOCAL_ONLY_AUTH_SECRET })` doesn't throw.
  - `assertSafeConfig({ APP_ENV: 'production', BETTER_AUTH_SECRET: LOCAL_ONLY_AUTH_SECRET })` throws an error containing `local-only`.
  - `assertSafeConfig({ BETTER_AUTH_SECRET: LOCAL_ONLY_AUTH_SECRET })`, with no `APP_ENV`, throws.
  - `assertSafeConfig({ APP_ENV: 'staging', BETTER_AUTH_SECRET: 'a-real-generated-secret' })` doesn't throw.
- [ ] **Step 2:** Run `pnpm --filter @ai-pass/api-server test -- startup-checks`. Expected: FAIL.
- [ ] **Step 3:** Implement `assertSafeConfig` and update `main.ts`:
  - load the root `.env` with `dotenv`, without overriding variables that are already set (so Docker and CI values win);
  - call `assertSafeConfig()`;
  - call `startApiServer()`.
- [ ] **Step 4: Rate-limit switch.** In `auth.ts`, change the `rateLimit.enabled` condition so that `AUTH_DISABLE_RATE_LIMIT === 'true'` only turns limits off when `isDevelopmentEnv()` is true.
- [ ] **Step 5:** Run `pnpm --filter @ai-pass/api-server test`. Expected: PASS. The existing suites also pass, because Task 2 sets `APP_ENV=test`.
- [ ] **Step 6:** Run `pnpm --filter @ai-pass/api-server dev` with Postgres up and the root `.env` filled in. Expected: `AI Pass API server listening on http://localhost:4000`. Then `curl http://localhost:4000/api/v1/health` returns 200.
- [ ] **Step 7:** Commit: `fix(api): start the server in dev; refuse local secrets outside local/test`.

---

### Task 4: Fake AI model

**Files:**
- Create: `packages/reasoning/ai-core/src/providers/mock.ts`, `packages/reasoning/ai-core/src/providers/mock.test.ts`, `packages/reasoning/provider-hub/src/catalog.test.ts`, `packages/reasoning/provider-hub/vitest.config.ts`
- Modify:
  - `packages/platform/shared/src/index.ts` (`ProviderId` adds `'mock'`)
  - `packages/reasoning/ai-core/src/provider-registry.ts`, `packages/reasoning/ai-core/src/index.ts`
  - `packages/reasoning/provider-hub/src/types.ts` (`HubProviderId` adds `'mock'`; `ProviderDefinition` adds `devOnly?: boolean`)
  - `packages/reasoning/provider-hub/src/catalog.ts`
  - `packages/reasoning/provider-hub/package.json` (test script and vitest)

**Interfaces:**
- Consumes: `isDevelopmentEnv` (Task 1); `AIProvider`, `ChatRequest` and `StreamChunk` from `ai-core` and `shared`.
- Produces:
  - `class MockProvider implements AIProvider` with `id = 'mock'`
  - `estimateTokens(text: string): number`, which is `Math.ceil(text.length / 4)`. S2-22 uses it for usage numbers.
  - The `mock` provider is registered only when `isDevelopmentEnv()`.
  - `ProviderCatalog` and the model catalog leave out `devOnly` entries unless `isDevelopmentEnv()`.

- [ ] **Step 1: Write failing tests** in `mock.test.ts`:
  - **Reply.** Calling `chat()` with last user message `"Hello"` and model `mock-1` yields exactly two chunks: `{ type: 'text', content: '[mock:mock-1] You said: "Hello"' }`, then `{ type: 'done' }`.
  - **Determinism.** The same request twice gives deeply equal chunk arrays.
  - **Long messages.** A user message over 200 characters is cut to 200 characters followed by `…` inside the quotes.
  - **Errors.** A message containing `#error:rate_limit` yields one chunk `{ type: 'error', error: 'rate_limit: mock rate limit' }`. `#error:timeout` gives `'timeout: mock timeout'`. `#error:bad_key` gives `'bad_key: mock invalid API key'`.
  - **Tool requests.** A message containing `#tool:look-up-order` yields `{ type: 'tool_call', toolCall: { id: 'mock-call-1', name: 'look-up-order', arguments: {} } }`, then `{ type: 'done' }`.
  - **Gating.** With `APP_ENV=local`, `getProvider('mock')` is a `MockProvider`. With `APP_ENV` unset, `getProvider('mock')` is `undefined` (load the registry fresh with `vi.resetModules()` and a stubbed env).
  - `estimateTokens('abcd')` is `1`, and `estimateTokens('abcde')` is `2`.
- [ ] **Step 2: Write failing tests** in `catalog.test.ts`:
  - With `APP_ENV=local`, `new ProviderCatalog().get('mock')` is defined and has `devOnly: true`.
  - With `APP_ENV` unset, it's `undefined`, and the model catalog has no `mock-1` model.
- [ ] **Step 3:** Run `pnpm --filter @ai-pass/ai-core test` and `pnpm --filter @ai-pass/provider-hub test`. Expected: FAIL.
- [ ] **Step 4: Implement.**
  - `MockProvider`: `complete()` behaves like `chat()` on the prompt text. The registry adds `['mock', () => new MockProvider()]` only when `isDevelopmentEnv()`.
  - Provider catalog entry: `{ id: 'mock', name: 'Fake model (local only)', description: 'Instant fixed answers for local development and tests', backendProvider: 'mock', supportsStreaming: true, supportsTools: true, devOnly: true }`. Use the existing `AuthMode` value that needs no key; if none exists, add `'none'`.
  - Model entry: id `mock-1`, provider `mock`, zero cost.
- [ ] **Step 5:** Run both test commands again. Expected: PASS. Then run `pnpm typecheck:ci`. Expected: PASS, since adding `'mock'` to the unions must not break other packages.
- [ ] **Step 6:** Commit: `feat(ai-core): add local-only fake model provider`.

---

### Task 5: Seed data

**Files:**
- Create: `packages/api-server/src/seed/data.ts`, `packages/api-server/src/seed/seed.ts`, `packages/api-server/src/seed/run.ts`, `packages/api-server/src/__tests__/seed.test.ts`
- Modify: `packages/api-server/package.json` (`"seed": "tsx src/seed/run.ts"`, `"seed:dist": "node dist/seed/run.js"`)

**Interfaces:**
- Consumes:
  - `isDevelopmentEnv` (Task 1)
  - `LOCAL_SEED_PASSWORD` (Task 3)
  - `getAuth()` from `@ai-pass/auth-core/server`; `getPrisma()` and `disconnectPrisma()` from `@ai-pass/db`
  - `signIn` and `agentFor` from `__tests__/support.ts`
- Produces:
  - `seedLocalData(options: { password: string }): Promise<SeedResult>`
  - `interface SeedResult { created: { users: number; organizations: number; workspaces: number; tools: number; knowledgeBases: number } }`, which counts only rows created by this run.
  - It throws `Error('Seeding is only allowed when APP_ENV is local or test')` otherwise.

**Seed contents** (`data.ts`, exactly):
- **Organizations:** Acme Test Co (slug `acme-test-co`) and Globex Test Co (slug `globex-test-co`). Users, roles and workspaces as listed in Global Constraints. User names: "Acme Owner", "Acme Admin", "Acme Member", "Globex Owner", "Globex Member".
- **Workspace settings, on every seeded workspace:** `defaultProviderId = process.env.DEFAULT_MODEL_PROVIDER ?? 'mock'`, `defaultModelId = 'mock-1'`, `allowedProviders = ['mock', 'local', 'openai', 'anthropic', 'mistral']`.
- **Acme "Support" tools:**
  - `look-up-order`, "Look up order", READ, enabled
  - `issue-refund`, "Issue refund", WRITE, enabled
  - `legacy-crm-export`, "Legacy CRM export", READ, **disabled**
  - Each `inputSchema` is a small JSON object schema, for example `{ type: 'object', properties: { orderId: { type: 'string' } }, required: ['orderId'] }`.
- **Acme "Support" knowledge bases:** "Help center articles" (ACTIVE), "Return policy drafts" (PENDING), "Old FAQ" (ARCHIVED). All have `sourceType: 'placeholder'` and are created by `owner@acme.test`.
- **Globex "Operations":** tool `check-shipment` ("Check shipment", READ, enabled); knowledge base "Warehouse manual" (ACTIVE).

- [ ] **Step 1: Write failing tests** in `seed.test.ts`. It's DB-backed and uses the same `describe.skipIf(!hasDatabase)` and CI hard-fail pattern as `auth.test.ts`, with `resetDatabase()` in `beforeEach`.
  - The first run returns `created.users === 5`, `organizations === 2`, `workspaces === 3`, `tools === 4`, `knowledgeBases === 4`.
  - A second run returns all zeros, and the row counts in `user`, `organization`, `team`, `tool` and `knowledge_base` are unchanged.
  - After deleting tool `issue-refund` and changing `member@acme.test`'s role to `admin`, re-running recreates `issue-refund` (`created.tools === 1`) and leaves the changed role as `admin`.
  - `owner@acme.test` signs in with the seed password; `GET /api/v1/me` returns role `owner` and workspaces named exactly `Support` and `Finance`.
  - `member@acme.test`'s `/api/v1/me` lists only `Support`.
  - `member@globex.test` calling `GET /api/v1/workspaces/<Acme Support id>/tools` gets 404.
  - Signing in as a seeded user doesn't create an extra organization: the `organization` count stays 2 after all five sign in.
  - With `APP_ENV` stubbed to `production`, `seedLocalData` rejects with the "only allowed" message and creates nothing.
- [ ] **Step 2:** Start Postgres, then run `pnpm --filter @ai-pass/api-server test -- seed` with `TEST_DATABASE_URL` set. Expected: FAIL.
- [ ] **Step 3: Implement `seedLocalData`.**
  - Users: look up by email; create missing ones with `getAuth().api.signUpEmail({ body: { email, password, name } })`.
  - Everything else: look up by natural key (organization slug; workspace name + organization; tool slug + workspace; knowledge base name + workspace) and create it with Prisma only if missing, using `randomUUID()` ids. Never update or delete an existing row.
  - `run.ts`: load the root `.env` without overriding, call `seedLocalData({ password: process.env.SEED_PASSWORD ?? LOCAL_SEED_PASSWORD })`, print one summary line per entity, call `disconnectPrisma()`, and exit with a non-zero code on error.
- [ ] **Step 4:** Run the seed tests. Expected: PASS. Then run the full `pnpm --filter @ai-pass/api-server test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat(api): add idempotent local seed data`.

---

### Task 6: Docker Compose and the local API image

**Files:**
- Create: `docker/postgres/init/01-create-test-db.sql`, `docker/api/local-start.sh`, `.gitattributes`
- Modify: `docker-compose.yml`, `Dockerfile.api`, `.dockerignore` (create it if missing, so `node_modules` and `.env` stay out of the image)

**Interfaces:**
- Consumes: the `seed:dist` script (Task 5) and `LOCAL_ONLY_AUTH_SECRET` (Task 3), whose value is copied literally into compose.
- Produces: compose services `postgres` (default profile), `api` (profile `app`), `ollama` (profile `ai`), and the `Dockerfile.api` target `local`.

- [ ] **Step 1: Database init.** `01-create-test-db.sql` contains `CREATE DATABASE aipass_test;`, mounted read-only at `/docker-entrypoint-initdb.d`. Postgres port mapping: `${POSTGRES_PORT:-5432}:5432`.
- [ ] **Step 2: Local image stage.** Add a `local` stage to `Dockerfile.api`, `FROM build AS local`, placed **between** `build` and the production stage so production stays last. It sets `ENV NODE_ENV=development APP_ENV=local PORT=4000` and runs `CMD ["sh", "docker/api/local-start.sh"]`. `local-start.sh` runs `pnpm --filter @ai-pass/db migrate:deploy`, then `pnpm --filter @ai-pass/api-server seed:dist`, then `node packages/api-server/dist/main.js`, with `set -e`.
- [ ] **Step 3: Line endings.** `.gitattributes` contains `*.sh text eol=lf`.
- [ ] **Step 4: `api` service** (profile `app`):
  - builds `Dockerfile.api` with target `local`;
  - waits for `postgres` to be healthy;
  - maps `${API_PORT:-4000}:4000`;
  - env: `DATABASE_URL=postgresql://aipass:aipass@postgres:5432/aipass_dev`, `APP_ENV=local`, `BETTER_AUTH_SECRET=local-only-auth-secret-do-not-use-in-production`, `BETTER_AUTH_URL=http://localhost:4000`, `AUTH_TRUSTED_ORIGINS=http://localhost:3000`, `AUTH_DISABLE_RATE_LIMIT=true`, `SEED_PASSWORD=local-test-password-2026`, `DEFAULT_MODEL_PROVIDER=mock`;
  - a `# local only — never use these values anywhere else` comment above the env block.
- [ ] **Step 5: `ollama` service** (profile `ai`): image `ollama/ollama` pinned to a specific tag, `${OLLAMA_PORT:-11434}:11434`, and a named volume for models.
- [ ] **Step 6: Verify the production build is unchanged.** Run `docker build -f Dockerfile.api -t aipass-api-prod .`, then `docker inspect aipass-api-prod --format '{{.Config.Env}} {{.Config.Cmd}}'`. Expected: the output contains `NODE_ENV=production` and `[node packages/api-server/dist/main.js]`.
- [ ] **Step 7: Verify the tester path from an empty volume.** Run `docker compose down -v`, then `docker compose --profile app up --build -d`, then wait until `curl http://localhost:4000/api/v1/health` returns 200. Then `curl -i -X POST http://localhost:4000/api/auth/sign-in/email -H "Content-Type: application/json" -d '{"email":"owner@acme.test","password":"local-test-password-2026"}'`. Expected: 200 with a `set-cookie` header. Also check `docker compose exec postgres psql -U aipass -lqt`. Expected: both `aipass_dev` and `aipass_test` are listed.
- [ ] **Step 8: Verify a restart.** Run `docker compose --profile app restart api`. Expected: the logs show the seed creating 0 rows, and the API is healthy again.
- [ ] **Step 9:** Commit: `feat(docker): two-database Postgres, local API image and tester profile`.

---

### Task 7: Local commands (`setup`, `doctor`, `reset`, `seed`, `ollama`)

**Files:**
- Create: `scripts/local/lib.mjs`, `scripts/local/lib.test.mjs`, `scripts/local/setup.mjs`, `scripts/local/doctor.mjs`, `scripts/local/reset.mjs`, `scripts/local/ollama.mjs`
- Modify:
  - root `package.json` scripts: `local:setup`, `local:doctor`, `local:reset`, `local:seed` (→ `pnpm --filter @ai-pass/api-server seed`), `local:ollama`, `dev:all` (→ `turbo run dev --filter=@ai-pass/api-server --filter=@ai-pass/web`), `test:scripts` (→ `node --test scripts/local/`)
  - `.env.example`: add `APP_ENV=local`, `TEST_DATABASE_URL=postgresql://aipass:aipass@localhost:5432/aipass_test`, `SEED_PASSWORD=local-test-password-2026`, `DEFAULT_MODEL_PROVIDER=mock`, `AUTH_DISABLE_RATE_LIMIT=true`, and `POSTGRES_PORT=5432`, `API_PORT=4000`, `WEB_PORT=3000`, `OLLAMA_PORT=11434`. Leave the existing provider keys as placeholders.

**Interfaces:**
- Consumes: compose services (Task 6), the db package's `generate`/`migrate`/`migrate:deploy` scripts, `local:seed` (Task 5).
- Produces (pure functions in `lib.mjs`, used by the scripts):
  - `mergeEnv(existingText: string, defaults: Record<string, string>): { text: string; added: string[] }` keeps every existing non-empty value, appends missing keys, and fills keys that are empty or `sk-...`-style placeholders only when the default provides a value.
  - `generateSecret(): string` returns 32 random bytes, base64 encoded.
  - `withPort(url: string, port: string): string`
  - `classifyDockerError(stderr: string): 'not-running' | 'not-installed' | 'other'`

- [ ] **Step 1: Write failing tests** in `lib.test.mjs` (`node:test` + `node:assert/strict`):
  - **`mergeEnv` keeps values.** With existing text `DATABASE_URL=postgres://x\nBETTER_AUTH_SECRET=keep` and defaults `{ BETTER_AUTH_SECRET: 'new', APP_ENV: 'local' }`: the text still contains `BETTER_AUTH_SECRET=keep`, it gains `APP_ENV=local`, and `added` is `['APP_ENV']`.
  - **`mergeEnv` fills empty values.** With existing `BETTER_AUTH_SECRET=`, the generated default fills it in, and `added` includes it.
  - **`mergeEnv` keeps comments.** Comments and blank lines in `existingText` come through unchanged.
  - **`withPort`.** `withPort('postgresql://aipass:aipass@localhost:5432/aipass_test', '5433')` ends with `@localhost:5433/aipass_test`.
  - **`classifyDockerError`.** Text containing `failed to connect to the docker API` or `dockerDesktopLinuxEngine` gives `'not-running'`; `'docker' is not recognized` or `command not found` gives `'not-installed'`.
  - `generateSecret()` returns a string that decodes to 32 bytes, and two calls differ.
- [ ] **Step 2:** Run `pnpm test:scripts`. Expected: FAIL.
- [ ] **Step 3:** Implement `lib.mjs`.
- [ ] **Step 4: Implement `setup.mjs`.** In order, safe to re-run:
  1. Check prerequisites (Node, pnpm, Docker). On a Docker failure, print the matching message: "Start Docker Desktop and try again" or "Install Docker Desktop: https://www.docker.com/products/docker-desktop/". Then exit 1.
  2. Write or merge the root `.env` from `.env.example`, generating `BETTER_AUTH_SECRET`. Write or merge `apps/web/.env.local` with a generated `NEXTAUTH_SECRET`. Apply `POSTGRES_PORT` to `DATABASE_URL` and `TEST_DATABASE_URL`.
  3. If the Postgres port is in use by something other than this compose project's container, stop with "Port <n> is already in use (another Postgres?). Set POSTGRES_PORT in .env to a free port, e.g. 5433, and run pnpm local:setup again."
  4. `docker compose up -d postgres`, then wait up to 60 seconds for it to be healthy.
  5. Create `aipass_test` if `SELECT 1 FROM pg_database WHERE datname='aipass_test'` returns nothing, using `docker compose exec -T postgres psql -U aipass`.
  6. Generate the Prisma client. Run `migrate:deploy` against both databases.
  7. Run the seed.
  8. Print the account table and the next command (`pnpm dev:api`).
- [ ] **Step 5: Implement `doctor.mjs`.** It prints ✓/✗ with a one-line fix for:
  - Docker running
  - Node version: ✗ below 20, warning below 22
  - pnpm version is 9.15.x
  - `.env` present with a non-empty `BETTER_AUTH_SECRET`
  - Postgres port reachable, and a port conflict (with the same message as setup)
  - both databases exist
  - `prisma migrate status` up to date for both
  - API health on `API_PORT`, reported as information only, not a failure, when the API isn't running

  It exits 1 if any ✗.
- [ ] **Step 6: Implement `reset.mjs`.**
  - Without `--yes`, it prints "This will delete all data in aipass_dev and reload the seed data. Run again with --yes to continue." and exits 0.
  - With `--yes`, it drops and recreates `aipass_dev` (terminating connections first), runs `migrate:deploy`, then the seed.
  - It never touches `aipass_test`.
- [ ] **Step 7: Implement `ollama.mjs`.** It runs `docker compose --profile ai up -d ollama`, then `docker compose exec ollama ollama pull <model>` for a small instruction model (the builder picks it), and prints the `LOCAL_PROVIDER_URL` to use.
- [ ] **Step 8:** Run `pnpm test:scripts`. Expected: PASS.
- [ ] **Step 9: Verify the Review Focus cases by hand, on Windows.**
  - **Fresh setup.** With Docker stopped, `pnpm local:setup` prints "Start Docker Desktop and try again" and exits 1. Start Docker, run `pnpm local:setup`: it finishes, and `pnpm local:doctor` is all ✓.
  - **Re-run.** `pnpm local:setup` again finishes with the seed reporting 0 rows created and `.env` unchanged, including the same `BETTER_AUTH_SECRET`.
  - **Missing test database.** Simulate an old volume: `docker compose exec -T postgres psql -U aipass -c "DROP DATABASE aipass_test"`, then `pnpm local:setup` recreates it.
  - **Port conflict.** With the local PostgreSQL 14 service running on 5432 and the compose Postgres stopped, setup prints the port-conflict message. Setting `POSTGRES_PORT=5433` makes it succeed.
  - **Reset.** `pnpm local:reset` without `--yes` changes nothing. With `--yes`, a tool deleted beforehand is back.
  - **Developer flow.** `pnpm dev:api` starts, and `pnpm test` runs the database suites against `aipass_test`.
- [ ] **Step 10:** Commit: `feat(scripts): cross-platform local setup, doctor, reset and ollama commands`.

---

### Task 8: Postman collection for testers

**Files:**
- Create: `tools/postman/AI-Pass-local.postman_collection.json`, `tools/postman/AI-Pass-local.postman_environment.json`

**Interfaces:**
- Consumes: seed accounts and the API routes on `dev`. The tool and knowledge-base routes are listed in `docs/AUTH-API.md` and in `packages/api-server/src/routes/*.ts`.
- Produces: a collection with folders `Auth`, `Me & workspaces`, `Tools`, `Knowledge bases`, `Agent bindings`, `Isolation checks`.

- [ ] **Step 1: Environment.** Variables: `baseUrl=http://localhost:4000`, `email=owner@acme.test`, `password=local-test-password-2026`, and `workspaceId` / `otherWorkspaceId` (filled in by scripts).
- [ ] **Step 2: Requests.**
  - `Auth`: sign in with `{{email}}`/`{{password}}`, sign out.
  - `Me & workspaces`: `GET /api/v1/me`. Its test script saves the first workspace id to `workspaceId` and asserts a 200 response.
  - `Tools`, `Knowledge bases`, `Agent bindings`: one request per existing route, each asserting its documented success status.
  - `Isolation checks`: signs in as `member@globex.test` and calls Acme's tools URL, asserting 404.
  - Each request has a description naming which seeded account to use.
- [ ] **Step 3: Verify.** With the tester stack up (Task 6), run `pnpm dlx newman@6 run tools/postman/AI-Pass-local.postman_collection.json -e tools/postman/AI-Pass-local.postman_environment.json --folder "Auth" --folder "Me & workspaces" --folder "Isolation checks"`. Expected: all assertions pass.
- [ ] **Step 4:** Commit: `feat(tools): Postman collection for the local test environment`.

---

### Task 9: Setup guides

**Files:**
- Create: `docs/getting-started/DEVELOPMENT.md`, `docs/getting-started/TEST-ENVIRONMENT.md`
- Modify: `docs/ENVIRONMENTS.md` (replace the "Local development" section with a link to DEVELOPMENT.md; keep the rest)

- [ ] **Step 1: `DEVELOPMENT.md`.** Cover:
  - prerequisites (the Node line says 22 recommended, 20 minimum);
  - `pnpm install`, `pnpm local:setup`, `pnpm dev:api`, `pnpm dev:all`;
  - running all tests, one test file (`pnpm --filter @ai-pass/api-server test -- seed`), and `pnpm test:scripts`;
  - `local:doctor`, `local:reset --yes`, `local:seed`, `local:ollama`;
  - how `APP_ENV` works and why the test database is separate;
  - the port override variables;
  - the account table;
  - a troubleshooting section for the three Review Focus messages.
- [ ] **Step 2: `TEST-ENVIRONMENT.md`.** One page, for people without Node:
  - prerequisites (Docker Desktop, git, Postman);
  - start: `docker compose --profile app up --build -d`;
  - stop: `docker compose --profile app down`;
  - reset: `docker compose --profile app down -v`, then start again;
  - the account table with the password;
  - importing the Postman files;
  - the fake model's trigger phrases (`#error:rate_limit`, `#error:timeout`, `#error:bad_key`, `#tool:<slug>`);
  - a note that the web app joins this setup in S2-29.
- [ ] **Step 3: Verify.** Follow `TEST-ENVIRONMENT.md` word for word on a machine or account without Node. Expected: every step works as written; fix the text wherever it doesn't.
- [ ] **Step 4:** Commit: `docs: developer and tester guides for the local environment`.

---

### Task 10: CI keeps the environment working

**Files:**
- Modify: `.github/workflows/ci.yml`

- [ ] **Step 1: Add a `local-setup` job** on `ubuntu-latest`. Steps:
  1. checkout, pnpm 9.15.0, Node 22 with the pnpm cache;
  2. `pnpm install --frozen-lockfile`;
  3. `pnpm local:setup`;
  4. `pnpm local:doctor`;
  5. `pnpm test:scripts`;
  6. `pnpm test`;
  7. `docker compose --profile app up --build -d`, then wait for health;
  8. the Newman command from Task 8 Step 3.
- [ ] **Step 2: Verify.** Push the branch to the fork and open a draft pull request into `dev`, only when the user asks for it. GitHub Actions must be enabled on the fork. Expected: both `verify` and `local-setup` pass.
- [ ] **Step 3:** Commit: `ci: prove the local environment sets up and passes on every PR`.

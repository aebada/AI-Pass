# Local test environment: design

Date: 2026-11-28 · Status: draft for approval · Repo: `abdqassar293/AI-Pass-project`, branch `dev`

## 1. Intent

Every developer and every member of the Testing team can run AI-Pass on their own machine and test their work there, without a shared server. There is no staging environment today. Sprint 2's work and its end-to-end tests need somewhere to run, so this comes first, before any other Sprint 2 task.

The second reason is reproducibility. Everyone starts from the same accounts and the same data. A bug a tester finds can be reproduced exactly by a developer on their own machine.

### Who uses it

| Who | What they do | What they need |
|---|---|---|
| Developers | Change code, see it immediately, run the tests before opening a pull request | Fast reload, the code running directly on their machine, a test run that doesn't touch their working data |
| Testing team | Exercise features as different users, check that one company can't see another's data, reset to a clean state | One command, no Node or pnpm required, known accounts, a way to call the API until the web screens exist |

## 2. Goals, non-goals, anti-goals

**Goals**
- One command sets everything up, one command starts it, one command resets it. Each works the same on Windows, macOS and Linux.
- Ready-made test accounts in two organizations, covering every role, plus sample workspaces, tools and knowledge bases.
- A fake AI model that answers instantly and the same way every time, with no API key, cost or internet. A real local model (Ollama) and real provider keys can be switched on when wanted.
- Two separate databases: one to work in, which keeps its data, and one that automated tests wipe on each run.
- A Docker-only way to run the whole stack for testers.
- Written instructions for each audience.

**Non-goals**
- A hosted staging environment. That stays Sprint 2 task S2-27.
- Running the Python service (`apps/backend-api`). It's being retired (S2-25) and is left out.
- The Laravel and legacy PHP sign-in services. The new stack uses Better Auth in `api-server`.
- Connecting the web app to the API. That's S2-29. This environment has to be ready for it, not do it.
- Production-grade security or performance.

**Anti-goals** (failure even if it technically works)
- Running the tests wipes a developer's or tester's working data.
- Any automated test needs a paid key, an internet connection or a real model to pass.
- Results differ between machines.
- A real secret or real API key ends up in git. Fixed, clearly labelled values used only by the local stack are allowed, because they protect no real data and production refuses to start with them (see 5.8).
- It only works on one operating system. Some existing shell scripts only work on macOS, and this must not repeat that.
- The fake model or the seeded accounts can be switched on in production.

## 3. Constraints and current state

- **Prerequisites.** Developers need Docker Desktop, Node 22 and pnpm 9.15. `package.json` `engines` stays `>=20`, so nobody on Node 20 is locked out. `local:doctor` warns on Node 20 and fails below 20. Testers need only Docker Desktop and git.
- **Starting point on `dev`:**
  - `docker-compose.yml` has one Postgres 16 service (`aipass_dev`).
  - `Dockerfile.api` builds the API image.
  - `docs/ENVIRONMENTS.md` has manual setup steps.
  - `.env.example` holds the root variables.
  - CI (`.github/workflows/ci.yml`) starts its own Postgres (`aipass_test`), applies migrations and runs the tests.
- **Test infrastructure.** Database-backed tests in `api-server` and `auth-core` use `DATABASE_URL`. `__tests__/support.ts` truncates every table between tests, so it must never point at a working database.
- **Bug found in passing.** `pnpm --filter @ai-pass/api-server dev` runs `tsx watch src/index.ts`. That file only exports `startApiServer` and never calls it, so the documented "API listens on port 4000" step doesn't start a server. `src/main.ts` is the real entry point.
- **Model providers.** They live in `packages/reasoning/ai-core` (the `AIProvider` interface; registry in `provider-registry.ts`) and the `provider-hub` catalog. No server-side model endpoint exists yet; that's S2-22.
- **Web app.** It runs with `next dev` and still uses NextAuth, which needs `NEXTAUTH_SECRET`. A separate bug noted for S2-29: `apps/web/auth.ts` reads `GOGLE_CLIENT_SECRET` instead of `GOOGLE_CLIENT_SECRET`.

## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **A. Everything in Docker** (database, API and web in containers, one `docker compose up`) | Easiest for testers. Slow for developers: rebuilds on code changes, and live reload in Docker is unreliable on Windows. | Rejected as the only mode |
| **B. Database and model in Docker, code on the machine, plus a Docker-only profile for testers** | Developers keep instant reload. Testers get one command with no Node. Both share the same accounts, data and fake model. Extends the existing compose file and `Dockerfile.api`. | **Chosen** |
| **C. VS Code dev container** | An identical setup for everyone, but it ties everyone to VS Code and has A's speed problem. | Rejected |

## 5. Design

### 5.1 Services (`docker-compose.yml`)

| Service | Profile | Port | Notes |
|---|---|---|---|
| `postgres` | default | 5432 | One Postgres 16 container holding **two databases**: `aipass_dev` (kept in a named volume) and `aipass_test`. The second is created by an init script mounted into `/docker-entrypoint-initdb.d`. |
| `ollama` | `ai` | 11434 | Optional real local model. Off unless asked for. |
| `api` | `app` | 4000 | Built from a new `local` stage in `Dockerfile.api`. The existing production stage, its `NODE_ENV=production` and its start command stay exactly as they are. The `local` stage runs with `APP_ENV=local` and `NODE_ENV=development`. On start it applies migrations, seeds the dev database if it's empty, then starts the server. |

**The web app is not in the tester profile yet.** It still runs NextAuth and isn't connected to the API, so a container for it would show testers the old demo, not the Sprint 2 work. Adding a `web` service to the `app` profile becomes part of S2-29, when the web app moves to the new sign-in. Until then, developers run it with `pnpm dev:all` and testers use the Postman collection (5.6).

Developers use the default profile. Testers use `--profile app`. Anyone can add `--profile ai`. All ports can be overridden through `.env` in case one is already taken.

### 5.2 Commands

All scripts are Node (`.mjs`) under `scripts/local/`, wired as root `package.json` scripts, so they behave the same on every OS.

| Command | Who | What it does |
|---|---|---|
| `pnpm local:setup` | Developers, once | Checks prerequisites. Creates `.env` from `.env.example` if missing, generating `BETTER_AUTH_SECRET` and `NEXTAUTH_SECRET` and setting the fake model as default. Starts Postgres and waits until it's healthy. Generates the Prisma client, migrates both databases, seeds the dev database. Safe to re-run. |
| `pnpm dev:api` | Developers | Starts the API with live reload. Requires fixing the script to run `src/main.ts`. |
| `pnpm dev:all` | Developers | Starts the API and web app together. |
| `pnpm local:seed` | Anyone | Adds any missing seed data. Never deletes anything. |
| `pnpm local:reset --yes` | Anyone | Drops and recreates the dev database, migrates, seeds. Without `--yes` it only prints what it would do. |
| `pnpm local:doctor` | Anyone | Checks Docker is running, Node and pnpm versions, free ports, database reachable, migrations up to date, API health. Prints a clear fix for each failure. |
| `pnpm test` | Developers, CI | Runs the tests against `aipass_test` only (see 5.5). |
| `docker compose --profile app up --build` | Testers | Runs the database and API with no Node needed (the web app joins this profile in S2-29). The tester guide gives this exact command, plus the reset command: `docker compose --profile app down -v`, then up again. |

### 5.3 Seed data

The seed is an idempotent TypeScript script in `packages/api-server/src/seed/`. It lives there and not in `packages/platform/db` because it needs Better Auth from `auth-core`, which already depends on `db`; putting it in `db` would create a circular dependency. Being in `api-server` also lets the API container run it.

How it creates data:
- Users and their password accounts are created in-process through Better Auth's server API, not over HTTP. Passwords are then hashed exactly as in real use, and HTTP sign-up rate limits don't apply.
- Organizations, memberships with roles, workspaces, workspace settings, tools and knowledge bases are written directly with Prisma **before** anyone signs in. Otherwise the first-sign-in step (`resolveSessionContext`) would give each user a personal organization instead.

It refuses to run unless `APP_ENV` is `local` or `test` (see 5.8).

| Organization | Accounts | Workspaces |
|---|---|---|
| Acme Test Co | `owner@acme.test` (owner), `admin@acme.test` (admin), `member@acme.test` (member) | "Support" (everyone), "Finance" (owner and admin only) |
| Globex Test Co | `owner@globex.test` (owner), `member@globex.test` (member) | "Operations" |

- **Password.** All accounts share one password from `SEED_PASSWORD` in `.env`, with a documented dev-only default. Emails use the reserved `.test` domain, which can never deliver mail.
- **Sample data in Acme "Support":**
  - Tools: one READ, one WRITE, one disabled.
  - Knowledge bases: one ACTIVE, one PENDING, one ARCHIVED.
  - Workspace settings allow the fake model and make it the default.
- **Isolation checks.** Globex has a few tools and knowledge bases of its own, so testers can confirm Acme users can't see them.
- **Agents.** The seed is structured so the agents and the three templates are added when S2-16 and S2-24 land.

### 5.4 Fake AI model

- **Provider.** A `mock` provider in `ai-core` that implements `AIProvider` and is registered in the provider registry. `provider-hub` lists it with a "development only" flag.
- **Deterministic output.** The same input always gives the same reply, including the model name and a summary of the last user message. Token counts are calculated from text length, so usage numbers are stable. There's no network call, and a small optional delay can be configured.
- **Trigger phrases** for testing error handling and screens:
  - a message containing `#error:rate_limit`, `#error:timeout` or `#error:bad_key` returns that error;
  - `#tool:<slug>` returns a request to call that tool.
- **Safety.** The `mock` provider is only added to the provider registry when `APP_ENV` is `local` or `test`. In any other environment it simply doesn't exist: choosing it fails as an unknown provider, in the API and in the web bundle alike. Blocking it at runtime would be weaker than this, so there's no separate runtime block. The default model for new workspaces is set by `DEFAULT_MODEL_PROVIDER` in `.env` (`mock` locally). The seed also writes it into the seeded workspaces' settings.
- **Real models.** The Ollama profile with the existing `local` provider (`LOCAL_PROVIDER_URL`). `pnpm local:ollama` downloads a small model. Real OpenAI, Anthropic and Mistral keys can be added to `.env`. The fake model stays the default.
- **Integration.** Until the server model service (S2-22) exists, the fake model is used directly through `ai-core` and in tests. S2-22 then uses it like any other provider.

### 5.5 Keeping test runs away from working data

- The test scripts point `DATABASE_URL` at `aipass_test`, through a `.env.test` that setup writes, or the test command's own environment.
- **Hard guard.** `resetDatabase()` in `__tests__/support.ts` (and any other truncate helper) refuses to run unless the connected database name ends in `_test`. This makes the anti-goal impossible, not just unlikely.
- CI keeps its own Postgres service named `aipass_test`, so the guard passes there unchanged.

### 5.6 Calling the API before the screens exist

Until S2-29 connects the web app, testers test through the API. A Postman collection and environment are checked into the repo:
- requests for sign-in and `/api/v1/me`;
- organizations and workspaces;
- tools, knowledge bases, and attaching both to agents;
- a pre-filled environment for each seeded account.

New endpoints get added to the collection as they're built.

### 5.7 Documentation

- `docs/getting-started/DEVELOPMENT.md`: developer setup and daily commands. This replaces the local-setup section of `docs/ENVIRONMENTS.md`, which then points to it.
- `docs/getting-started/TEST-ENVIRONMENT.md`: one page for testers. The Docker command, the reset command, the account table, how to use the Postman collection, how to trigger the fake model's errors.

These bring forward part of Sprint 2 task S2-46.

### 5.8 Environment flag, local secrets and rate limits

- **`APP_ENV` is the safety switch** (`local`, `test`, `staging`, `production`). If it's missing, it counts as `production`, so anything unset fails safe. Development-only features check `APP_ENV`, never `NODE_ENV`: the seed, the fake model, fixed local secrets, and relaxed rate limits. `NODE_ENV` keeps its normal meaning (secure cookies, optimised builds). The local stack sets `NODE_ENV=development` so cookies work over plain `http://localhost`.
- **Local secrets for testers.** Testers have no `.env`, because `local:setup` needs Node. So `docker-compose.yml` contains fixed values for `BETTER_AUTH_SECRET`, `SEED_PASSWORD` and the URLs, each marked "local only". Developers' `.env` gets freshly generated values from `local:setup`. The API refuses to start if `APP_ENV` is `staging` or `production` and the auth secret equals the committed local value, so a copied compose file can never reach a real environment with a known secret.
- **Sign-in rate limiting** is turned off in the local stack (`AUTH_DISABLE_RATE_LIMIT=true`). All tester traffic comes from one machine and the seeded accounts get switched constantly, so the 5-per-minute limit would block normal testing. The setting is only honoured when `APP_ENV` is `local` or `test`. Rate limiting stays covered by automated tests.
- **Production deploys are untouched.** The production image, its start command, and `migrate:deploy` as a separate release step stay as `docs/ENVIRONMENTS.md` describes.

### 5.9 Keeping it working

- A CI job on Ubuntu runs `pnpm local:setup`, then `pnpm local:doctor`, then the tests. If a change breaks the setup, the pull request shows it.

## 6. Success criteria

- A developer on a fresh Windows machine with Docker, Node and pnpm clones the repo, runs `pnpm install`, `pnpm local:setup` and `pnpm dev:api`, and has the API answering on port 4000 with seeded accounts. This takes under 15 minutes, excluding downloads.
- A tester with only Docker and git runs one command, then signs in as `owner@acme.test` through the Postman collection.
- `pnpm test` runs the database tests for real and passes, and the dev database's data is unchanged afterwards.
- The fake model answers with no internet connection.
- The CI setup job passes.

## 7. Decisions made after review

A reviewer read this design as the builder would. These points were settled as builder-level calls; any of them can be overridden:

1. **`APP_ENV` is the safety switch, not `NODE_ENV`.** The production Docker stage is unchanged, and testers get a separate `local` stage (5.1, 5.8).
2. **Fixed, labelled local-only secrets** are committed in `docker-compose.yml`, so testers really do need only one command. Production refuses to start with them (5.8).
3. **The web container is deferred to S2-29.** Until then testers use Postman (5.1).
4. **The seed lives in `api-server`.** It creates users through Better Auth in-process and everything else through Prisma (5.3).
5. **The fake model is left out of the registry entirely outside `local`/`test`,** instead of being blocked at runtime. The default model comes from `DEFAULT_MODEL_PROVIDER` (5.4).
6. **Sign-in rate limiting is off in the local stack only** (5.8).
7. **`engines.node` stays `>=20`**, and the doctor command warns below 22 (3).

## 8. Left to the builder

- The exact text format of the fake model's replies, and the full list of trigger phrases beyond those named above.
- Script internals, output formatting, and how port overrides are read.
- Which small model `pnpm local:ollama` downloads.
- Exact names of sample tools and knowledge bases.

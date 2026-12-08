# Development setup

This guide gets the API, a seeded database and a fake AI model running on your machine. Testers without Node should use [TEST-ENVIRONMENT.md](TEST-ENVIRONMENT.md) instead.

## Prerequisites

- Node 22 recommended, 20 minimum. `pnpm local:doctor` warns on 20 and 21.
- pnpm 9.15 (`corepack enable` picks the pinned version).
- Docker Desktop, running.
- git.

## First run

```bash
pnpm install
pnpm local:setup
pnpm dev:api
```

`pnpm local:setup` is safe to run again. It does this:

1. Checks Node, pnpm and Docker.
2. Writes `.env` from `.env.example` and generates `BETTER_AUTH_SECRET`. It never overwrites values you already set. It also writes `apps/web/.env.local`.
3. Starts the `postgres` container and waits until it is healthy.
4. Creates the `aipass_test` database if it is missing.
5. Generates the Prisma client and builds the workspace packages.
6. Applies migrations to `aipass_dev` and `aipass_test`.
7. Seeds `aipass_dev` and prints the accounts.

The API listens on `http://localhost:4000`. Health check: `http://localhost:4000/api/v1/health`.

To run the API and the web app together:

```bash
pnpm dev:all
```

## Tests

```bash
pnpm test                                        # all packages
pnpm --filter @ai-pass/api-server test -- seed   # one test file (matches "seed")
pnpm test:scripts                                # tests for scripts/local
```

API tests run against `aipass_test`, never `aipass_dev`.

## Everyday commands

| Command | What it does |
|---|---|
| `pnpm local:doctor` | Checks Docker, Node, pnpm, `.env`, Postgres, both databases and migrations. Prints a fix for each problem. |
| `pnpm local:reset --yes` | Drops `aipass_dev`, migrates it and seeds it again. Never touches `aipass_test`. `local:setup` and `local:reset` take their database URLs from `.env` (never from your shell) and refuse non-local hosts. Without `--yes` it only explains what it would do. |
| `pnpm local:seed` | Loads the seed data into the database in `DATABASE_URL`. Safe to repeat. Refuses any database host other than `localhost`, `127.0.0.1`, `::1` or `postgres`. |
| `pnpm local:ollama` | Starts the optional Ollama container (`ai` profile) and pulls `qwen2.5:0.5b-instruct`. Prints `LOCAL_PROVIDER_URL=http://localhost:11434/v1`. Put that in `.env` to use a real local model. |

## How `APP_ENV` works

`APP_ENV` is one of `local`, `test`, `staging` or `production`. A missing or unknown value counts as `production`. Development-only features check `APP_ENV`, never `NODE_ENV`.

- `local` (the `.env` default): the fake model is registered.
- `test`: set by the test runner.
- `staging` and `production`: the fake model is not registered, and the server refuses to start if `BETTER_AUTH_SECRET` is the local-only secret.

The test database is separate (`aipass_test`, set in `TEST_DATABASE_URL`) so tests can wipe and rebuild data without destroying the data you use by hand.

Other local settings in `.env`: `SEED_PASSWORD`, `DEFAULT_MODEL_PROVIDER=mock`, `AUTH_DISABLE_RATE_LIMIT=true`.

## Changing ports

Set these in `.env` if something already uses the default:

| Variable | Default |
|---|---|
| `POSTGRES_PORT` | 5432 |
| `API_PORT` | 4000 |
| `WEB_PORT` | 3000 |
| `OLLAMA_PORT` | 11434 |

After changing `POSTGRES_PORT`, run `pnpm local:setup` again so the database URLs are updated. The API reads `API_PORT`, then `PORT`, then uses 4000.

## Accounts

All accounts share one password, `SEED_PASSWORD` (default `local-test-password-2026`).

| Organization | Email | Role | Workspaces |
|---|---|---|---|
| Acme Test Co | `owner@acme.test` | owner | Support, Finance |
| Acme Test Co | `admin@acme.test` | admin | Support, Finance |
| Acme Test Co | `member@acme.test` | member | Support |
| Globex Test Co | `owner@globex.test` | owner | Operations |
| Globex Test Co | `member@globex.test` | member | Operations |

The Support workspace has three tools (`look-up-order`, `issue-refund`, and `legacy-crm-export`, which is disabled) and three knowledge bases (active, pending and archived), plus a draft agent, the Customer Support Agent (`customer-support-agent`). Operations has the tool `check-shipment` and one knowledge base.

## Troubleshooting

**Docker is not running.** `pnpm local:setup` and `pnpm local:doctor` print `Start Docker Desktop and try again.` Start Docker Desktop, wait until it says it is running, and repeat the command.

**Docker is not installed.** The scripts print `Install Docker Desktop: https://www.docker.com/products/docker-desktop/`. Install it, start it, and repeat the command.

**Port in use.** The scripts print `Port 5432 is already in use (another Postgres?). Set POSTGRES_PORT in .env to a free port, e.g. 5433, and run pnpm local:setup again.` Do what it says. The number in the message is whichever port was in conflict.

For anything else, run `pnpm local:doctor`.

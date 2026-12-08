# Test environment (no Node needed)

Run the AI-Pass API with sample data and a fake AI model. You need Docker, git and Postman. No account keys, no Node.

## Before you start

- Docker Desktop, running.
- git.
- Postman (or Newman).

```bash
git clone https://github.com/abdqassar293/AI-Pass-project.git
cd AI-Pass-project
```

## Start

```bash
docker compose --profile app up --build -d
```

The first `--build` takes several minutes. Later starts take seconds. When it is up, open `http://localhost:4000/api/v1/health`. If the page does not load yet, wait a few seconds and refresh. If port 4000 or 5432 is taken, put `API_PORT=4001` or `POSTGRES_PORT=5433` on its own line in a file named `.env` next to `docker-compose.yml`, then start again. If you change `API_PORT`, change `baseUrl` in Postman too.

The web app joins this setup in Sprint 2 task S2-29. Until then you test the API only.

## Stop and reset

```bash
docker compose --profile app down
```

To delete all data and start fresh:

```bash
docker compose --profile app down -v
docker compose --profile app up --build -d
```

## Accounts

One password for all accounts: `local-test-password-2026`.

| Organization | Email | Role |
|---|---|---|
| Acme Test Co | `owner@acme.test` | owner |
| Acme Test Co | `admin@acme.test` | admin |
| Acme Test Co | `member@acme.test` | member |
| Globex Test Co | `owner@globex.test` | owner |
| Globex Test Co | `member@globex.test` | member |

Acme has workspaces Support (everyone) and Finance (owner and admin). Globex has Operations.

## Postman

1. In Postman choose Import and select the collection and the environments from `tools/postman/`:
   `AI-Pass-local.postman_collection.json` plus the environment files. There is one environment per seeded account:

   | Environment | File |
   |---|---|
   | AI-Pass local - owner@acme.test | `AI-Pass-local.postman_environment.json` |
   | AI-Pass local - admin@acme.test | `AI-Pass-local.acme-admin.postman_environment.json` |
   | AI-Pass local - member@acme.test | `AI-Pass-local.acme-member.postman_environment.json` |
   | AI-Pass local - owner@globex.test | `AI-Pass-local.globex-owner.postman_environment.json` |
   | AI-Pass local - member@globex.test | `AI-Pass-local.globex-member.postman_environment.json` |

2. To work as an account, pick its environment (top right), then run Auth, Sign in. To switch account, pick another environment and run Sign in again. The collection's requests are written for the Acme owner, so assertions that need owner rights fail for the other accounts; that is the point when you test permissions.
3. Run the collection with the Runner, in order. Folders: Auth, Me & workspaces, Tools, Knowledge bases, Agent bindings, Isolation checks.

Run Auth and "Me & workspaces" first. They save `workspaceId` and other values that later folders need, so "Isolation checks" fails if you skip them. Each full run adds one workspace, one tool and one archived knowledge base to the local data. Use the reset above to clean up.

## The fake model

The fake model needs no key. It repeats what you say, and reacts to these phrases in your message:

| Say | Result |
|---|---|
| `#error:rate_limit` | error `rate_limit: mock rate limit` |
| `#error:timeout` | error `timeout: mock timeout` |
| `#error:bad_key` | error `bad_key: mock invalid API key` |
| `#tool:<slug>` | the model calls that tool, for example `#tool:look-up-order` |

Any other text gets `[mock:mock-1] You said: "<your text>"`.

These phrases become reachable from the API once the model and test-console endpoint lands (Sprint 2, S2-22 and S2-23). Until then developers and the automated tests use them.

## Troubleshooting

**Docker isn't running.** Commands fail with a message like "Cannot connect to the Docker daemon" or "failed to connect to the docker API". Start Docker Desktop, wait until it says it is running, and repeat the command.

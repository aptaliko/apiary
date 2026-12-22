# Apiary

A single-owner app for keeping beehive records: hives (μελίσσια), their inspections (έλεγχοι)
and their harvests (τρύγοι). The UI is in Greek and is built for use on a phone.
Next.js 16 (App Router), React 19, PostgreSQL 16 with Drizzle, Better Auth, Vitest and Playwright.

The design is in `docs/superpowers/specs/2026-12-22-apiary-design.md`; the build plan is in
`docs/superpowers/plans/2026-12-22-apiary.md`.

## Requirements

- Node 22 or later (the Docker image pins `node:22`), with pnpm 10 (`corepack enable`)
- Docker, for PostgreSQL
- Chromium for Playwright (`pnpm exec playwright install chromium`)

## First run

```sh
cp .env.example .env.local      # then fill in the values (see below)
docker compose up -d db         # PostgreSQL 16 on 127.0.0.1:5433 (5433, not 5432, so it does not clash with other local databases)
pnpm install
pnpm db:migrate                 # migrates the development database (the app also does this at start-up)
pnpm seed:owner                 # creates the one owner account, with OWNER_PASSWORD from .env.local
pnpm dev                        # http://localhost:3000
```

Sign in with the owner password at `/sign-in`. The email address is fixed (`owner@apiary.local`)
and is not shown; there is one account and sign-up is off.

## The owner password

- `pnpm seed:owner` creates the account with `OWNER_PASSWORD` (at least 12 characters). It
  refuses to run a second time.
- `pnpm owner:set-password` replaces the password with the current `OWNER_PASSWORD` and signs
  out every session that uses the old one.
- The password is stored hashed (Argon2) in the database. The app never reads `OWNER_PASSWORD`
  while it runs, so the value can be removed from `.env.local` once the account exists.
- Sign-in allows five attempts a minute per address, then answers with a "try again later"
  message.

## Environment

Every key the app reads is listed in `.env.example`:

| Key                  | Purpose                                                                                                        |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL`       | Development database (port 5433 from `docker compose`)                                                         |
| `DATABASE_URL_TEST`  | Test database; the test run migrates it and resets its tables                                                  |
| `BETTER_AUTH_SECRET` | At least 32 random characters (`openssl rand -base64 32`)                                                      |
| `BETTER_AUTH_URL`    | Public base URL of the app                                                                                     |
| `TRUSTED_PROXIES`    | Proxies whose address is skipped when reading `x-forwarded-for` (IPv4 or CIDR, comma-separated); empty locally |
| `OWNER_PASSWORD`     | The owner's password for `pnpm seed:owner` and `pnpm owner:set-password`; hashed in the database               |
| `LOG_LEVEL`          | Lowest level written: `debug`, `info` (default), `warn`, `error`, `silent`                                     |

Optional for end-to-end runs: `E2E_PORT` (default `3100`) and `E2E_BASE_URL`.

## Tests

```sh
pnpm test        # unit and integration tests against DATABASE_URL_TEST
pnpm test:e2e    # Playwright, desktop and mobile; starts its own server on E2E_PORT
```

The end-to-end run resets the test database and starts its own server, so it never reuses a
development server. Stop any stray `next dev` before a run if a port is busy. Most end-to-end
tests sign in by setting the owner's session cookie directly: the sign-in form is limited to
five attempts a minute, and a suite of many tests would exhaust that. The form itself is tested
once, in `tests/e2e/sign-in.spec.ts`, on the desktop project.

The full check, as run before a commit:

```sh
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm test:e2e
```

## Operations

- The app runs as one instance. Sign-in limits are held in memory, so they reset on restart and
  are not shared between instances.
- Migrations run at every start of the app, before it takes requests, so a deployment migrates
  on its first start. A failed migration stops the process.
- Unexpected errors show a generic message in Greek. The server log records the place, the error
  type and its code, never the message text or any personal data.
- `docker build -t apiary:local .` builds the production image locally. Nothing is pushed. The
  image has not been built as part of the test runs yet.
- Formatting: `pnpm format` (Prettier) and `pnpm format:check`. Prettier settings are in `.prettierrc.json`.

## Not set up yet

- Production deployment: the image registry, server, reverse proxy and TLS. Nothing is set up in
  production yet.
- Continuous integration: the test suites run only when someone runs them.
- Backups of the database volume.

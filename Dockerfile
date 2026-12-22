# Production image for Apiary. Built locally with `docker build -t apiary:local .`
# and not pushed anywhere: deployment is deferred (spec section 14).
# Node 22 is pinned to match the plan; the workstation may run a newer Node.
FROM node:22-bookworm-slim AS base
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Page-data collection imports the database client, which reads DATABASE_URL at import.
# The pool connects only at request time, so a placeholder is enough here. It is set on this
# command only (not as ENV), so no real value is built into the image; the runtime gets its own.
RUN DATABASE_URL=postgres://build:build@127.0.0.1:5432/build pnpm build

FROM node:22-bookworm-slim AS run
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 MIGRATIONS_DIR=/app/migrations
WORKDIR /app
RUN groupadd --system --gid 10001 app && useradd --system --uid 10001 --gid app app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/public ./public
# The migrations run at start-up (src/instrumentation.ts), so the image carries them.
COPY --from=build --chown=app:app /app/src/db/migrations ./migrations
USER app
EXPOSE 3000
CMD ["node", "server.js"]

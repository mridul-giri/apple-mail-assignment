# Image for the Express API only. Build it from the repo root (the Turborepo
# workspace root), because the API imports @repo/db and @repo/core as source:
#   docker build -f apps/api/Dockerfile .
# The web app is not part of this image; it is deployed on its own.

FROM node:24-slim

# Bun installs the workspace and runs the scripts; Node runs the server (through tsx).
COPY --from=oven/bun:1.4.5 /usr/local/bin/bun /usr/local/bin/bun
# Prisma's engines need OpenSSL.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Manifests first, so the install layer is cached until a dependency changes.
# Every workspace manifest is copied so the frozen lockfile matches.
COPY package.json bun.lock ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY packages/db/package.json packages/db/
COPY packages/core/package.json packages/core/
RUN bun install --frozen-lockfile --filter api

COPY tsconfig.base.json ./
COPY packages packages
COPY apps/api apps/api
RUN bun run db:generate

ENV NODE_ENV=production
CMD ["bun", "run", "--cwd", "apps/api", "start"]

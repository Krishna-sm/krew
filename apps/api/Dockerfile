# syntax=docker/dockerfile:1
ARG BUN_VERSION=1.4.3
FROM oven/bun:${BUN_VERSION}-slim AS bun-base

FROM bun-base AS pruner
WORKDIR /app
RUN bun add -g turbo@^2.10.3
COPY . .
RUN turbo prune @krew/api --docker

FROM bun-base AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/bun.lock ./bun.lock
RUN bun install --frozen-lockfile

COPY --from=pruner /app/out/full/ .
RUN bun run --cwd apps/api build

FROM bun-base AS runner
WORKDIR /app
ENV NODE_ENV=production

USER bun

COPY --from=builder /app/apps/api/dist ./apps/api/dist

EXPOSE 3001
CMD ["bun", "apps/api/dist/index.js"]

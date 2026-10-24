# syntax=docker/dockerfile:1
ARG BUN_VERSION=1.4.3
FROM oven/bun:${BUN_VERSION}-slim AS bun-base

FROM bun-base AS pruner
WORKDIR /app
RUN bun add -g turbo@^2.10.3
COPY . .
RUN turbo prune @krew/web --docker

FROM bun-base AS builder
WORKDIR /app
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/bun.lock ./bun.lock
RUN bun install --frozen-lockfile

COPY --from=pruner /app/out/full/ .
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
RUN bun run --cwd apps/web build

FROM bun-base AS runner
WORKDIR /app
ENV NODE_ENV=production

USER bun

COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/.next ./apps/web/.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/web/package.json ./apps/web/package.json

EXPOSE 3000
CMD ["bun", "run", "--cwd", "apps/web", "start"]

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
ARG API_INTERNAL_URL
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_IMAGE_HOST
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 \
  API_INTERNAL_URL=$API_INTERNAL_URL \
  NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL \
  NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
  NEXT_PUBLIC_IMAGE_HOST=$NEXT_PUBLIC_IMAGE_HOST
RUN bun run --cwd apps/web build

FROM bun-base AS runner
WORKDIR /app
ENV NODE_ENV=production

USER bun

COPY --from=builder --chown=bun:bun /app/apps/web/.next/standalone ./
COPY --from=builder --chown=bun:bun /app/apps/web/.next/static ./apps/web/.next/static

ENV HOSTNAME=0.0.0.0 PORT=3000
EXPOSE 3000
CMD ["bun", "apps/web/server.js"]

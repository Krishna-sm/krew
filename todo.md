# Krew Monorepo Scaffolding — TODO & Progress Tracker

> Tracking progress against all requirements and hard rules defined in [`scaffold-prompt.md`](./scaffold-prompt.md).

---

## 📊 High-Level Summary

| Category                         | Total Tasks | Completed | Remaining | Status  |
| :------------------------------- | :---------: | :-------: | :-------: | :-----: |
| **1. Root Setup & Config**       |      6      |     6     |     0     | ✅ Done |
| **2. Core Packages**             |      6      |     6     |     0     | ✅ Done |
| **3. Applications**              |      4      |     4     |     0     | ✅ Done |
| **4. Observability & Docker**    |      3      |     3     |     0     | ✅ Done |
| **5. CI/CD & Workflows**         |      4      |     4     |     0     | ✅ Done |
| **6. Verification & Done Means** |      7      |     7     |     0     | ✅ Done |

---

## Detailed Task Breakdown

### 1. Root Setup & Tooling

- [x] **Root `package.json`**: Initialized with `devEngines.packageManager: "bun@1.4.3"`, workspaces (`apps/*`, `packages/*`, `packages/contracts/*`, `packages/features/*`), and all root scripts (`dev:web`, `dev:mobile`, `dev:mobile:storybook`, `build`, `lint`, `typecheck`, `test`, `format`, `format:check`, `db:*`).
- [x] **Prettier Configuration**: `.prettierrc` matching CRM with `prettier-plugin-tailwindcss`, `prettier-plugin-tailwindcss-canonical-classes`, `prettier-plugin-organize-imports`, `tailwindStylesheet`, and `tailwindFunctions: ["cn", "cva"]`.
- [x] **Prettier Ignore**: `.prettierignore` configured for monorepo ignore patterns.
- [x] **Turborepo Configuration**: `turbo.json` with `build`, `lint`, `typecheck`, `test`, `dev`, `globalPassThroughEnv`.
- [x] **Git Repository & Ignore**: Initialized git repo and created comprehensive `.gitignore`.
- [x] **Workspace Glob Placeholders**: Created `packages/contracts/.gitkeep` and `packages/features/.gitkeep`.

---

### 2. Core Packages (`packages/`)

- [x] **`packages/typescript-config`**: Shared tsconfig bases (`base.json`, `nextjs.json`, `react-library.json`, `hono.json`).
- [x] **`packages/eslint-config`**: Shared flat ESLint configs (`base.js`, `next.js`).
- [x] **`packages/env`**:
  - [x] `@t3-oss/env-core` and `@t3-oss/env-nextjs` wiring with Zod v4 syntax (`z.url()`).
  - [x] Area schemas: `api.ts`, `db.ts`, `infra.ts`, `web.ts`, `mobile.ts`.
  - [x] Sibling test suites: `api.test.ts`, `db.test.ts`, `infra.test.ts`, `web.test.ts`, `mobile.test.ts` (All 14 unit tests passing).
- [x] **`packages/infra`**:
  - [x] OpenTelemetry Node SDK initialization (`src/o11y/sdk.ts`).
  - [x] Pino logger helper (`src/o11y/logger.ts`) and tracer (`src/o11y/tracer.ts`).
  - [x] Shared domain error classes (`src/errors/index.ts`).
  - [x] Sibling unit test (`src/o11y/sdk.test.ts`, passing).
- [x] **`packages/db`**:
  - [x] Drizzle ORM + PostgreSQL client export (`src/index.ts`).
  - [x] Empty schema export (`src/schema.ts`).
  - [x] `drizzle.config.ts` configured for PostgreSQL.
  - [x] Sibling unit test for client configuration (`src/index.test.ts`, passing).
  - [x] `migrations/meta/_journal.json` initialized for clean migrations.
- [x] **`packages/ui`** (Web Design System):
  - [x] Initialized with shadcn tokens + Tailwind v4 tokens.
  - [x] `src/styles/globals.css` with Krew design tokens (Light/Dark variables from `docs/design.md`).
  - [x] `cn()` helper utility in `src/lib/utils.ts` with sibling unit test (`src/lib/utils.test.ts`, passing).
  - [x] Zero placeholder components (scaffold-only).
- [x] **`packages/ui-native`** (Mobile Design System):
  - [x] NativeWind tailwind preset exporting identical tokens from `docs/design.md`.
  - [x] Sibling unit test (`src/index.test.ts`, passing).
  - [x] Zero placeholder components (scaffold-only).

---

### 3. Applications (`apps/`)

- [x] **`apps/api`** (Hono):
  - [x] Generated via Hono CLI with Bun template.
  - [x] Installed `better-auth`, `@better-auth/expo`, `@hono/zod-validator`, `@krew/env`, `@krew/infra`.
  - [x] Health route with OpenTelemetry span at `/health` (`src/health.ts`).
  - [x] Sibling test `src/health.test.ts` (passing).
  - [x] Server entry point `src/index.ts` listening on port 3001 with OTel SDK initialization.
- [x] **`apps/web`** (Next.js App Router):
  - [x] Generated via `create-next-app` (TypeScript, Tailwind v4, App Router, empty template).
  - [x] Playwright test configuration (`playwright.config.ts`).
  - [x] Next.js OpenTelemetry registration (`instrumentation.ts`).
  - [x] Vitest configuration (`vitest.config.ts`).
  - [x] Minimal entry point (`app/page.tsx`, `app/layout.tsx`).
- [x] **`apps/mobile`** (Expo Router + NativeWind):
  - [x] Generated via `create-expo-app` (blank-typescript).
  - [x] Installed Expo Router, NativeWind v4, Reanimated, Haptics, `@storybook/react-native`.
  - [x] NativeWind setup (`metro.config.js`, `tailwind.config.js`, `global.css`).
  - [x] Root layout (`app/_layout.tsx`) switching to Storybook UI when `EXPO_PUBLIC_STORYBOOK === "true"` (from `@krew/env/mobile`).
  - [x] Storybook setup in `apps/mobile/.storybook/index.tsx`.
- [x] **`apps/storybook`** (Web Storybook):
  - [x] Initialized with `react-vite` storybook template.
  - [x] Addons installed: `@storybook/addon-docs`, `@storybook/addon-a11y`, `@storybook/addon-vitest`, `@storybook/addon-themes`.
  - [x] Configured `.storybook/main.ts` with stories globs matching CRM:
    - `../stories/**/*.mdx` and `../stories/**/*.stories.@(ts|tsx)`
    - `../../web/features/**/storybook/*.mdx` and `*.stories.@(ts|tsx)`
  - [x] Vitest browser mode integration with Playwright Chromium.
  - [x] Port set to 6006.

---

### 4. Observability & Docker Stack

- [x] **`docker-compose.yml`**:
  - [x] PostgreSQL 17 (`postgres:17.2-alpine`) with health check (`pg_isready`).
  - [x] OpenTelemetry Collector Contrib (`otel/opentelemetry-collector-contrib:0.100.0`) with validation health check.
  - [x] Grafana Tempo (`grafana/tempo:2.7.2`) for traces.
  - [x] Grafana Loki (`grafana/loki:3.0.0`) for logs.
  - [x] Prometheus (`prom/prometheus:v2.54.0`) for metrics.
  - [x] Grafana (`grafana/grafana:11.5.10`) on host port 3002 with pre-provisioned datasources.
  - [x] Health checks on every container (`krew-postgres-1`, `krew-tempo-1`, `krew-loki-1`, `krew-prometheus-1`, `krew-otel-collector-1`, `krew-grafana-1`).
- [x] **`docker/observability/` configurations**:
  - [x] `collector/config.yaml` (OTLP receivers, exporters to Tempo & Loki).
  - [x] `tempo.yaml` & `loki.yaml` configs.
  - [x] `prometheus.yaml` config.
  - [x] `grafana/provisioning/datasources/datasources.yaml`.
  - [x] `grafana/provisioning/dashboards/dashboards.yaml`.

---

### 5. Dockerfiles, CI Workflows & Environment

- [x] **`apps/api/Dockerfile`**: Multi-stage, `turbo prune --docker`, `oven/bun:1.4.3-slim`, non-root user.
- [x] **`apps/web/Dockerfile`**: Multi-stage, `turbo prune --docker`, `oven/bun:1.4.3-slim`, non-root user.
- [x] **`.github/workflows/ci.yml`**:
  - [x] Trigger on push & PR.
  - [x] Pinned `oven-sh/setup-bun` to 1.4.3.
  - [x] `bun install --frozen-lockfile` -> format:check -> lint -> typecheck -> test -> build.
  - [x] PostgreSQL service container for database tests.
- [x] **`.github/workflows/build.yml`**: Docker build and push workflow on `v*` tags.
- [x] **`.github/workflows/storybook.yml`**: PR workflow for Playwright Chromium, storybook build & vitest test run.
- [x] **`.env.example` & `.env`**: Local values matching `docker-compose.yml` (no real secrets).

---

## 🎯 "Done Means" Verification Checklist

Run each of these and capture actual console output:

1. [x] **`bun install` succeeds on a clean clone.**
2. [x] **`bun run db:up` → every container is healthy. `bun run db:migrate` runs (no-op).**
3. [x] **`bun run dev:web` → web on :3000, api `/health` on :3001, Storybook on :6006.**
4. [x] **`bun run dev:mobile` → Expo starts and the API is reachable. With `EXPO_PUBLIC_STORYBOOK=true`, the Storybook UI opens.**
5. [x] **`bun run format:check`, `lint`, `typecheck`, `test` and `build` all pass.**
6. [x] **The `/health` trace shows up in Grafana (Tempo).**
7. [x] **Repository tree and list of hand-written files with a one-line reason for each.**

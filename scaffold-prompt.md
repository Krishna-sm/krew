# Prompt: Scaffold the Krew monorepo

You are scaffolding a new Turborepo for **Krew**, an internal HR app (attendance, leave, feedback). Read `docs/architecture.md` and `docs/design.md` in this folder first.

**Reference repo:** `/Users/apple/Documents/mmi/crm`. Mirror its conventions: workspace globs, turbo tasks, prettier config, Storybook layout, `features/` and `contracts/` packaging, env package, OpenTelemetry + Grafana stack, CI shape. **Read it, never modify it.** Where Krew differs from the CRM, the differences are listed below.

---

## Step 0: Plan first, then wait

Before running anything, reply with:

1. The exact list of commands you will run, in order, with the package/CLI version each one installs.
2. The final directory tree.
3. Anything in this prompt that is ambiguous, or that conflicts with the reference repo.

Do not start until I approve the plan.

---

## Hard rules

1. **Use each tool's own installer or CLI.** Do not hand-write what a generator produces. Use `bunx create-next-app`, `bunx create-expo-app`, `bun create hono`, `bunx storybook@latest init`, `bunx shadcn@latest init`, the NativeWind install steps from its docs, `bunx drizzle-kit`, and `bunx husky init`. Hand-write only what no CLI generates: workspace wiring, turbo.json, compose file, workflows, env schemas.
2. **Scaffold and setup only.** Do not create any UI component, screen, feature, contract, table, route (except `/health`) or story.
3. **Strip generator demo content.** Remove the Next.js demo page and its assets, Expo's example tabs and screens, Hono's hello-world, and Storybook's example `stories/` folder. Leave empty entry points (one route that renders nothing meaningful, e.g. a blank page) so the apps build.
4. **No slop.** No placeholder comments ("// TODO: add logic"), no unused exports, no wrapper functions that just pass through, no `any`, no `@ts-ignore`, no `eslint-disable`, no try/catch that swallows errors, no default values that hide a missing env var, no `SKIP_*` flags that bypass validation outside CI build steps.
5. **Pin versions.** Use exact or caret versions as the CLI writes them. Pin Docker image tags; never use `latest`.
6. **Package manager is Bun.** Root `devEngines.packageManager` pins the Bun version (same pattern as the CRM `package.json`). `bun.lock` is committed. Never use npm, yarn or pnpm.
7. **Tailwind everywhere:** Tailwind v4 on web and Storybook, NativeWind on mobile. No CSS modules, no styled-components, no StyleSheet-only styling.
8. **Zod v4** syntax only (`z.email()`, `z.uuid()`, `z.url()`).

---

## Layout

Package scope: `@krew/*`.

```
apps/
  api/          Hono. Routing + composition only: mounts routes, middleware, auth handler.
                Business logic is imported from packages/features/*/server.
  web/          Next.js (App Router). Full portal (employee + manager + admin).
                app/ = routes, layouts and guards only. features/<feature>/ holds everything else.
  mobile/       Expo + Expo Router. app/ = routes and guards only. features/<feature>/ holds everything else.
                React Native Storybook runs inside this app behind a flag (see Storybook).
  storybook/    Web Storybook (react-vite). Renders packages/ui stories and web feature stories.
packages/
  db/           Drizzle + Postgres (docker). drizzle.config.ts, client, migrations folder.
                Schema index exists but is empty — tables come with features.
  ui/           Web design system (shadcn init + Tailwind v4). Only globals.css with the tokens
                from docs/design.md as CSS variables (light + dark), plus cn(). No components.
  ui-native/    Mobile design system (NativeWind). Only the NativeWind/Tailwind theme with the
                same tokens. No components.
  infra/        Cross-cutting runtime: o11y (OTel SDK init, logger, tracer), errors.
  env/          @t3-oss/env-core (api, db, infra), @t3-oss/env-nextjs (web), env-core with
                clientPrefix "EXPO_PUBLIC_" (mobile). One schema file per area.
  contracts/    Workspace glob only (packages/contracts/*). Empty for now.
  features/     Workspace glob only (packages/features/*). Empty for now.
  typescript-config/  Shared tsconfig bases (as in the CRM).
  eslint-config/      Shared flat ESLint config (as in the CRM).
```

Root `workspaces`: `apps/*`, `packages/*`, `packages/contracts/*`, `packages/features/*`.

**Feature package shape** (for later; document it in the root README, don't create one): `packages/features/<name>/{server,shared}` with exports `./server` and `./shared`. Contract packages are `packages/contracts/<name>/{shared,server}`, the same as the CRM's `@crm/lead-contract`.

**Differences from the CRM**

- Postgres, not MySQL (`postgres:<pinned>` image, `DATABASE_URL=postgres://…`).
- Auth is Better Auth with email OTP and the Expo plugin (install only; wiring comes with the auth feature).
- A mobile app and a `ui-native` package exist.
- No worker, voice, phone or email packages.

---

## Dev scripts (root package.json)

All of them load env the CRM way: `bun --env-file=.env turbo run …`.

| Script                               | Runs                                                                           |
| :----------------------------------- | :----------------------------------------------------------------------------- |
| `dev:web`                            | `turbo run dev --filter=@krew/web --filter=@krew/api --filter=@krew/storybook` |
| `dev:mobile`                         | `turbo run dev --filter=@krew/mobile --filter=@krew/api`                       |
| `dev:mobile:storybook`               | mobile with `EXPO_PUBLIC_STORYBOOK=true`                                       |
| `build`, `lint`, `typecheck`, `test` | as in the CRM                                                                  |
| `format`, `format:check`             | prettier                                                                       |
| `db:up` / `db:down` / `db:reset`     | `docker compose up -d --wait` / `down` / `down -v && up -d --wait`             |
| `db:generate` / `db:migrate`         | drizzle-kit via `packages/db`                                                  |

Ports: web 3000, api 3001, storybook 6006, grafana 3002, postgres 5432.

---

## Storybook

**Web (`apps/storybook`)**

- Init with `bunx storybook@latest init` (react-vite), then add the addons the CRM uses: docs, a11y, vitest, themes.
- `stories` globs, the same as the CRM's `.storybook/main.ts`:
  - `../stories/**/*.mdx` and `../stories/**/*.stories.@(ts|tsx)`: `packages/ui` component stories
  - `../../web/features/**/storybook/*.mdx` and `*.stories.@(ts|tsx)`: web feature stories
- Story convention, for later (document it, don't create it): `stories/<component>/<component>.mdx`, `<component>.stories.tsx`, plus `features/`, `recipes/` and `resilience/` folders. Feature stories live in `apps/web/features/<feature>/storybook/`.
- Tests: `@storybook/addon-vitest` in browser mode with Playwright (Chromium). Wire it into `bun run test` for this app.

**Mobile (inside `apps/mobile`)**

- `@storybook/react-native` set up in the same Expo app with its CLI.
- Root layout switches to the Storybook UI when `EXPO_PUBLIC_STORYBOOK === "true"`. Read the flag from the env package, not from raw `process.env`.
- Story globs: `../features/**/storybook/*.stories.tsx` and `../../../packages/ui-native/**/*.stories.tsx`.

---

## Testing

- **Vitest** in every package and app that has code. Each one gets its own `vitest.config.ts`, and turbo runs `test` in each.
- **No `test/`, `tests/` or `__tests__` folders.** Tests sit beside the file: `health.ts` → `health.test.ts`.
- **Every server file gets a sibling test.** In this scaffold that means: the api `health` route, each env schema (valid input passes, a missing or invalid var fails), the db client config and the OTel SDK init.
- **Playwright** for UI tests: through Storybook's vitest browser mode, plus a Playwright config in `apps/web` (`bun create playwright`) with no example specs.

---

## Observability

Same shape as the CRM (`docker-compose.yml`, `docker/observability/`, `packages/infra/src/o11y`):

- **docker-compose.yml:** postgres, otel-collector, tempo (traces), loki (logs), prometheus (metrics) and grafana, with provisioned datasources. Pin every image tag and add a healthcheck to every service.
- **`packages/infra/src/o11y`:** OTel Node SDK init (OTLP HTTP exporter to the collector), a logger and a tracer helper, configured from `env` (`OTEL_SERVICE_NAME`, `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_SAMPLING_RATE`, `LOG_LEVEL`).
- **Wiring:** the API starts the SDK at boot, and web uses Next's `instrumentation.ts`.
- **Check:** a request to `/health` must show up as a trace in Grafana (Tempo).

---

## Formatting and hooks

- Copy the CRM `.prettierrc` exactly: `prettier-plugin-tailwindcss`, `prettier-plugin-organize-imports`, the `tailwindStylesheet` pointing at `packages/ui/src/styles/globals.css`, and `tailwindFunctions: ["cn", "cva"]`. Copy `.prettierignore` too.
- Husky + lint-staged: the pre-commit hook runs prettier on staged files, then `bun turbo run lint typecheck test`.

---

## Docker and CI

- **`Dockerfile`** for `api` and for `web`: multi-stage, `turbo prune --docker`, `oven/bun:<pinned>` base, non-root user.
- **`.github/workflows/ci.yml`** (push + PR): `oven-sh/setup-bun` pinned to the `devEngines` version → `bun install --frozen-lockfile` → format check → lint → typecheck → `turbo run test --filter='!@krew/storybook'` → build. Use a Postgres service container for the db tests.
- **`.github/workflows/build.yml`** (on a `v*` tag): build and push the api and web images. Registry name and secrets are inputs; do not invent them.
- **`.github/workflows/storybook.yml`** (PRs touching `packages/ui`, `apps/storybook` or `apps/web/features`): install Playwright Chromium → build Storybook → run the Storybook vitest suite → upload `storybook-static` as an artifact.
- `.env.example` lists every variable the env package validates, with **local-only** values that match `docker-compose.yml` (no real secrets).

---

## Done means

Run each of these and paste the actual output:

1. `bun install` succeeds on a clean clone.
2. `bun run db:up` → every container is healthy. `bun run db:migrate` runs (no-op).
3. `bun run dev:web` → web on :3000, api `/health` on :3001, Storybook on :6006.
4. `bun run dev:mobile` → Expo starts and the API is reachable. With `EXPO_PUBLIC_STORYBOOK=true`, the Storybook UI opens.
5. `bun run format:check`, `lint`, `typecheck`, `test` and `build` all pass.
6. The `/health` trace shows up in Grafana.
7. A tree of the final repo, and the list of every file you hand-wrote instead of generating, with a one-line reason for each.

If a step fails, report the failure with its output. Do not skip it or work around it.

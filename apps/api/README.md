# @krew/api

Hono API. Locally and in Docker it runs on Bun (`src/index.ts`). On Vercel it runs as one Node serverless function (`src/vercel.ts`).

## Local

```sh
bun install
bun run db:up                 # also needed by bun run test (db and auth tests use real Postgres)
bun run db:migrate
bun run db:seed:super-admin   # +919988776655 / krishna.web18@gmail.com, safe to rerun
bun run dev
```

Open http://localhost:3001/health. To sign in, `POST /api/auth/phone-number/send-otp` with `{ "phoneNumber": "+919988776655" }`, read the code from the API's console (`[Phone OTP] +919988776655: 123456`, with `OTP_CHANNEL=console` from `.env.example`), then `POST /api/auth/phone-number/verify` with `{ "phoneNumber", "code" }`.

## Deploying to Vercel

`bun run deploy -- api --pr <n>` or `--prod` deploys the API from your machine (see [docs/ci.md](../../docs/ci.md)). Vercel never builds the repo, and its project has no Git connection and no environment variables. Everything comes from `.env.preview` or `.env.prod`:

```
verify → migrate (Neon) → bundle → vercel deploy --prebuilt -e … → smoke /health
```

- `bun run build:vercel` bundles `src/vercel.ts` into `.vercel/output/functions/api.func/index.mjs` (Build Output API v3). The build fails if the bundle is not one file or imports anything other than a Node built-in.
- `scripts/vercel-deploy.ts` checks that `VERCEL_PROJECT_ID` is `krew-api` and checks the runtime env against the `@krew/env` schemas. It fails if a secret value or a Vercel id appears in the output. It then deploys with every value passed as `--env`, so values are only set on that deployment.
- Cleanup and the smoke test are shared with Storybook in `@krew/deploy` (`packages/deploy`).
- OTLP export is off on Vercel. `OTEL_EXPORTER_OTLP_ENDPOINT` is not injected, and pino logs to stdout, which shows up in the Vercel logs.

### Preview, per PR

1. `bun run deploy -- api --pr <n>` creates the Neon branch `pr-<n>` in the `krew-preview` project, migrates it and deploys. `bun run deploy -- web --pr <n>` or `all` deploys the web preview that talks to it (see [apps/web/README.md](../web/README.md)).
2. The deployment gets the alias `https://krew-api-pr-<n>.vercel.app`, and the command posts or updates one comment on the PR with the URL.

Run it again after a new push to redeploy. `bun run deploy -- cleanup --pr <n>` deletes the PR's deployments, aliases and Neon branch; nothing deletes them on its own.

`scripts/neon-preview-branch.ts` connects as Neon's default database `neondb` and role `neondb_owner`, so `krew-preview` must keep both. The preview project is separate from `krew-prod`, which means prod data is never copied into a preview branch. It writes the branch's URLs to a mode-600 file the deploy reads, never to the terminal.

### Production

`bun run deploy -- api --prod`, from an up-to-date `main`, migrates the prod database through its direct URL, deploys with `--prod`, and smoke-tests both the new deployment and `https://krew-api.vercel.app`. It asks before it runs.

### Rollback

```sh
vercel rollback <previous-production-deployment-url> --scope kanasonkhgmailcoms-projects
```

Use `vercel rollback`, never `vercel promote` on a preview. Promoting rebuilds the deployment without the `--env` values that were passed at deploy time, so every request fails at cold start.

## Secrets and variables

The deploy reads them from `.env.preview` and `.env.prod`. [docs/ci.md](../../docs/ci.md#credentials) lists every key and where it comes from, and `bun run env:pull` fills in what GitHub can give back.

| Name                           | Preview                                                                                                                                                     | Production                                          |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| `VERCEL_API_PROJECT_ID`        | `krew-api` id (`prj_…`)                                                                                                                                     | same                                                |
| `NEON_API_KEY`                 | Neon API key scoped to the `krew-preview` project only                                                                                                      |                                                     |
| `NEON_PROJECT_ID`              | `krew-preview` project id. Its default branch holds schema and seed data                                                                                    |                                                     |
| `DATABASE_URL`                 | from the PR's Neon branch                                                                                                                                   | `krew-prod` **pooled** URL (`-pooler` host)         |
| `DATABASE_MIGRATION_URL`       | from the PR's Neon branch                                                                                                                                   | `krew-prod` **direct** URL, used only by migrations |
| `BETTER_AUTH_SECRET`           | `openssl rand -base64 48`                                                                                                                                   | the value in use, different from preview            |
| `WEB_APP_URL`                  | computed: `https://krew-web-pr-<n>.vercel.app`                                                                                                              | production web origin                               |
| `CORS_ORIGINS`                 | comma-separated; the deploy appends the PR's web preview origin                                                                                             | comma-separated origins                             |
| `LOG_LEVEL`                    | `debug`                                                                                                                                                     | `info`                                              |
| `OTEL_SAMPLING_RATE`           | `1`                                                                                                                                                         | `0.1`                                               |
| `OTP_CHANNEL`                  | `console` (the code goes to the function log) or `email`                                                                                                    | `email`                                             |
| `SMTP_HOST` / `SMTP_PORT`      | `smtp.gmail.com` / `465`                                                                                                                                    | same                                                |
| `SMTP_USER` / `SMTP_PASS`      | the Gmail address that sends the codes / its App Password                                                                                                   | same                                                |
| `EMAIL_FROM`                   | `Krew <that Gmail address>`                                                                                                                                 | same                                                |
| `FIREBASE_API_SERVICE_ACCOUNT` | optional. Service account JSON that reads Firebase App Distribution releases (`GET /api/app-releases/latest`). Unset: the route returns `{ release: null }` | same                                                |
| `FIREBASE_ANDROID_APP_ID`      | `1:<project number>:android:<hex>`. Required when the service account is set                                                                                | same                                                |

The deploy computes these, so they are not stored: `BETTER_AUTH_URL` (the preview alias, or `https://krew-api.vercel.app`), the preview's `WEB_APP_URL` and the web origin added to its `CORS_ORIGINS`, `OTEL_SERVICE_VERSION` (the commit SHA) and `NODE_ENV=production`. `PORT` is unset on Vercel and defaults to 3001.

A new runtime variable goes in four places in the same PR: its `packages/env` schema, `RUNTIME_KEYS` in `scripts/vercel-deploy.ts`, `.env.example`, and `DEPLOY_KEYS` in `packages/deploy/src/deploy-env.ts` (plus `API_RUNTIME` in `deploy-plan.ts`).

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

`.github/workflows/deploy-api.yml` deploys the API, called from `ci.yml` (see [docs/ci.md](../../docs/ci.md)). Vercel never builds the repo, and its project has no Git connection and no environment variables. Everything comes from GitHub:

```
verify → migrate (Neon) → bundle → vercel deploy --prebuilt -e … → smoke /health
```

- `bun run build:vercel` bundles `src/vercel.ts` into `.vercel/output/functions/api.func/index.mjs` (Build Output API v3). The build fails if the bundle is not one file or imports anything other than a Node built-in.
- `scripts/vercel-deploy.ts` checks that `VERCEL_PROJECT_ID` is `krew-api` and checks the runtime env against the `@krew/env` schemas. It fails if a secret value or a Vercel id appears in the output. It then deploys with every value passed as `--env`, so values are only set on that deployment.
- Cleanup and the smoke test are shared with Storybook in `@krew/deploy` (`packages/deploy`).
- OTLP export is off on Vercel. `OTEL_EXPORTER_OTLP_ENDPOINT` is not injected, and pino logs to stdout, which shows up in the Vercel logs.

### Preview, per PR

1. Add the **`Preview:api`** label to a non-draft PR from this repo. **`Preview:web`** deploys this API preview too, because the web preview of the same PR talks to it (see [apps/web/README.md](../web/README.md)).
2. The workflow then runs CI and creates the Neon branch `pr-<n>` in the `krew-preview` project. It migrates that branch and deploys.
3. The deployment gets the alias `https://krew-api-pr-<n>.vercel.app`, and the workflow posts or updates one comment on the PR with the URL.

New pushes redeploy. Draft PRs never deploy, and marking one ready for review deploys it. Removing the last of `Preview:api` and `Preview:web`, converting the PR to draft, or closing it deletes the PR's deployments, alias and Neon branch.

`scripts/neon-preview-branch.ts` connects as Neon's default database `neondb` and role `neondb_owner`, so `krew-preview` must keep both. The preview project is separate from `krew-prod`, which means prod data is never copied into a preview branch.

Without `Preview:web`, a deploy is skipped when nothing the API depends on changed. The list comes from its workspace dependencies: see [docs/ci.md](../../docs/ci.md#what-counts-as-a-change-to-an-app).

### Production

On a push to `main`, the workflow runs CI, migrates the prod database through its direct URL, deploys with `--prod`, and smoke-tests both the new deployment and `https://krew-api.vercel.app`.

### Rollback

```sh
vercel rollback <previous-production-deployment-url> --scope kanasonkhgmailcoms-projects
```

Use `vercel rollback`, never `vercel promote` on a preview. Promoting rebuilds the deployment without the `--env` values that were passed at deploy time, so every request fails at cold start.

## Secrets and variables

Repository secrets, used only by the workflow:

| Name                | Value                     |
| ------------------- | ------------------------- |
| `VERCEL_TOKEN`      | Vercel access token       |
| `VERCEL_ORG_ID`     | Vercel team id (`team_…`) |
| `VERCEL_PROJECT_ID` | `krew-api` id (`prj_…`)   |

Environment `preview`:

| Name                           | Kind   | Value                                                                                                                                                       |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEON_API_KEY`                 | secret | Neon API key scoped to the `krew-preview` project only                                                                                                      |
| `NEON_PROJECT_ID`              | var    | `krew-preview` project id. Its default branch holds schema and seed data, no real data                                                                      |
| `BETTER_AUTH_SECRET`           | secret | `openssl rand -base64 48`                                                                                                                                   |
| `CORS_ORIGINS`                 | var    | Comma-separated origins. The workflow appends the PR's web preview origin                                                                                   |
| `LOG_LEVEL`                    | var    | `debug`                                                                                                                                                     |
| `OTEL_SAMPLING_RATE`           | var    | `1`                                                                                                                                                         |
| `OTP_CHANNEL`                  | var    | `console` (the code goes to the function log) or `email`                                                                                                    |
| `SMTP_HOST`                    | var    | `smtp.gmail.com`                                                                                                                                            |
| `SMTP_PORT`                    | var    | `465`                                                                                                                                                       |
| `SMTP_USER`                    | var    | The Gmail address that sends the codes                                                                                                                      |
| `SMTP_PASS`                    | secret | That account's Gmail App Password                                                                                                                           |
| `EMAIL_FROM`                   | var    | `Krew <that Gmail address>`                                                                                                                                 |
| `FIREBASE_API_SERVICE_ACCOUNT` | secret | Optional. Service account JSON that reads Firebase App Distribution releases (`GET /api/app-releases/latest`). Unset: the route returns `{ release: null }` |
| `FIREBASE_ANDROID_APP_ID`      | var    | Firebase Android app ID, `1:<project number>:android:<hex>`. Required when the service account is set                                                       |

Environment `production` (deployment branches: `main` only):

| Name                           | Kind   | Value                                               |
| ------------------------------ | ------ | --------------------------------------------------- |
| `DATABASE_URL`                 | secret | `krew-prod` **pooled** URL (`-pooler` host)         |
| `DATABASE_MIGRATION_URL`       | secret | `krew-prod` **direct** URL, used only by migrations |
| `BETTER_AUTH_SECRET`           | secret | `openssl rand -base64 48`, different from preview   |
| `WEB_APP_URL`                  | var    | Production web origin                               |
| `CORS_ORIGINS`                 | var    | Comma-separated origins                             |
| `LOG_LEVEL`                    | var    | `info`                                              |
| `OTEL_SAMPLING_RATE`           | var    | `0.1`                                               |
| `OTP_CHANNEL`                  | var    | `email`                                             |
| `SMTP_HOST`                    | var    | `smtp.gmail.com`                                    |
| `SMTP_PORT`                    | var    | `465`                                               |
| `SMTP_USER`                    | var    | The Gmail address that sends the codes              |
| `SMTP_PASS`                    | secret | That account's Gmail App Password                   |
| `EMAIL_FROM`                   | var    | `Krew <that Gmail address>`                         |
| `FIREBASE_API_SERVICE_ACCOUNT` | secret | Same as preview                                     |
| `FIREBASE_ANDROID_APP_ID`      | var    | Same as preview                                     |

The workflow computes these, so they are not stored: `BETTER_AUTH_URL` (the preview alias, or `https://krew-api.vercel.app`), the preview's `WEB_APP_URL` (`https://krew-web-pr-<n>.vercel.app`) and the web origin added to its `CORS_ORIGINS`, `OTEL_SERVICE_VERSION` (the commit SHA) and `NODE_ENV=production`. Previews get `DATABASE_URL` from their Neon branch. `PORT` is unset on Vercel and defaults to 3001.

A new runtime variable goes in four places in the same PR: its `packages/env` schema, `RUNTIME_KEYS` in `scripts/vercel-deploy.ts`, `.env.example`, and both Environments above.

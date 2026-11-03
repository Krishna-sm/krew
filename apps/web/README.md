# @krew/web

Next.js admin panel. Locally and in Docker it runs with `next start` / the `standalone` server. On Vercel it runs as Vercel's Next.js functions.

## Local

```sh
bun install
bun run dev    # http://localhost:3000, talks to the API at NEXT_PUBLIC_API_URL
```

Docker (`apps/web/Dockerfile`, `build.yml`) uses `output: "standalone"` and is unchanged by the Vercel deploy.

## Deploying to Vercel

`.github/workflows/deploy-web.yml` deploys the web app. Vercel never builds from Git, and the `krew-web` project has no Git connection and no environment variables. Everything comes from GitHub:

```
verify (ci.yml) → vercel build (NEXT_PUBLIC_* for this env) → check env and built API host
  → vercel deploy --prebuilt --env … → smoke /login → alias → smoke alias → pairing check → PR comment
```

- `scripts/vercel-build.ts` writes `.vercel/project.json` at the repo root, with the project settings in code (`framework: nextjs`, `rootDirectory: apps/web`). It takes `--prod` or `--pr <number>`, the same target as `vercel-deploy.ts`, because `vercel deploy --prebuilt --prod` rejects output not built with `vercel build --prod`. It runs `vercel build` without `VERCEL_TOKEN`, so the build never reads settings or env from the Vercel dashboard, and `vercel pull` is never used.
- Next.js functions list the files they ship in `filePathMap`, as paths relative to the repo root, instead of copying them into `.vercel/output`. So the deploy runs from the repo root, in the same job as the build.
- `scripts/vercel-deploy.ts` checks that the project is `krew-web`, and refuses to run without `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. It never passes `--yes`. Before deploying, it:
  - validates the env it builds and injects with `createWebEnv` and `createInfraEnv`;
  - checks that the API URLs point at this PR's API preview (or, in production, the production API);
  - checks that the built files contain that API host and not the other one;
  - checks that no Vercel token or id is in any file it ships.
- The smoke test checks `/login`, because `/` redirects there when there is no session.
- OTLP export is off on Vercel. `OTEL_EXPORTER_OTLP_ENDPOINT` is not injected, and pino logs to stdout, which shows up in the Vercel logs.

### Preview, per PR

1. Add the **`Preview:web`** label to a non-draft PR from this repo.
2. The workflow runs CI, builds the web app pointed at `https://krew-api-pr-<n>.vercel.app`, and deploys it to `https://krew-web-pr-<n>.vercel.app`.
3. `Preview:web` also makes `deploy-api.yml` deploy that API preview, on its own Neon branch, even when no API file changed. Its `CORS_ORIGINS` and `WEB_APP_URL` include the web preview origin. The web workflow waits until the API answers `/health` with `access-control-allow-origin` set to that origin.
4. The workflow posts or updates one comment on the PR with both URLs.

A web preview never talks to the production API. New pushes redeploy. Draft PRs never deploy, and marking one ready for review deploys it. Removing `Preview:web`, converting the PR to draft, or closing it deletes the PR's web deployments and alias. The API preview stays while `Preview:api` is still on the PR.

A deploy is skipped when nothing the web app depends on changed: `apps/web`, `packages/{ui,ui-shared,env,infra,locals,deploy,typescript-config}`, `packages/contracts/auth`, `packages/features/auth`, the root `package.json`, `bun.lock`, `.github/actions/lfs-pull`, `deploy-web.yml` or `ci.yml`.

### Production

On a push to `main`, the workflow runs CI, builds the app pointed at `https://krew-api.vercel.app`, deploys with `--prod`, and smoke-tests `/login` on both the new deployment and `https://krew-web.vercel.app`.

The first deploy to a new Vercel project becomes production, even without `--prod`. So the first `krew-web` deploy must be the production deploy from `main`. Add `Preview:web` to a PR only after that.

### Rollback

```sh
vercel rollback <previous-production-deployment-url> --scope kanasonkhgmailcoms-projects
```

Use `vercel rollback`, never `vercel promote` on a preview. Promoting rebuilds the deployment without the `--env` values that were passed at deploy time, which broke the API's production (#43).

### Sessions on `*.vercel.app`

`vercel.app` is on the Public Suffix List, so `krew-web-…vercel.app` and `krew-api-…vercel.app` are different sites. The API's session cookie is third-party to the web origin, and a browser keeps it only with `SameSite=None; Secure`. This is true for previews and for production. A custom domain shared by web and API removes the problem. Until then, login on a deployed web app may not keep its session.

## Env

| Name                          | When    | Preview                              | Production                    |
| ----------------------------- | ------- | ------------------------------------ | ----------------------------- |
| `NEXT_PUBLIC_APP_URL`         | build   | `https://krew-web-pr-<n>.vercel.app` | `https://krew-web.vercel.app` |
| `NEXT_PUBLIC_API_URL`         | build   | `https://krew-api-pr-<n>.vercel.app` | `https://krew-api.vercel.app` |
| `API_INTERNAL_URL`            | both    | same as `NEXT_PUBLIC_API_URL`        | same as `NEXT_PUBLIC_API_URL` |
| `LOG_LEVEL`                   | runtime | var `debug`                          | var `info`                    |
| `OTEL_SAMPLING_RATE`          | runtime | var `1`                              | var `0.1`                     |
| `OTEL_SERVICE_VERSION`        | runtime | head SHA                             | `github.sha`                  |
| `NODE_ENV`                    | runtime | `production`                         | `production`                  |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | —       | unset                                | unset                         |

`NEXT_PUBLIC_*` is inlined at build time, so every preview is its own build. `next.config.ts` validates `API_INTERNAL_URL` at build time, and `proxy.ts` reads it at runtime, so it is passed at both.

## Secrets and variables

Repository secrets, used only by the workflow:

| Name                    | Value                     |
| ----------------------- | ------------------------- |
| `VERCEL_TOKEN`          | Vercel access token       |
| `VERCEL_ORG_ID`         | Vercel team id (`team_…`) |
| `VERCEL_WEB_PROJECT_ID` | `krew-web` id (`prj_…`)   |

The workflow maps `VERCEL_WEB_PROJECT_ID` to `VERCEL_PROJECT_ID`. The repo-level `VERCEL_PROJECT_ID` is the API's.

The web app has no secrets of its own. It reads `LOG_LEVEL` and `OTEL_SAMPLING_RATE` from the `preview` and `production` Environments, which it shares with the API. Every URL is computed in the workflow.

## Vercel project setup

Create `krew-web` once, in the team that owns `krew-api`:

- no Git connection;
- no environment variables (`GET /v9/projects/<id>/env` returns none);
- Deployment Protection off, so the smoke test and reviewers can open previews.

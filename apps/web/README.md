# @krew/web

Next.js admin panel. Locally and in Docker it runs with `next start` / the `standalone` server. On Vercel it runs as Vercel's Next.js functions.

## Local

```sh
bun install
bun run dev    # http://localhost:3000, proxies /api/* to the API at API_INTERNAL_URL
```

Docker (`apps/web/Dockerfile`, `build.yml`) uses `output: "standalone"` and is unchanged by the Vercel deploy.

## Deploying to Vercel

`bun run deploy -- web --pr <n>` or `--prod` deploys the web app from your machine (see [docs/ci.md](../../docs/ci.md)). Vercel never builds from Git, and the `krew-web` project has no Git connection and no environment variables. Everything comes from `.env.preview` or `.env.prod`:

```
bun run verify → vercel build (NEXT_PUBLIC_* for this env) → check env and built API host
  → vercel deploy --prebuilt --env … → smoke /login → alias → smoke alias → pairing check → PR comment
```

- `scripts/vercel-build.ts` writes `.vercel/project.json` at the repo root, with the project settings in code (`framework: nextjs`, `rootDirectory: apps/web`). It takes `--prod` or `--pr <number>`, the same target as `vercel-deploy.ts`, because `vercel deploy --prebuilt --prod` rejects output not built with `vercel build --prod`. It runs `vercel build` without `VERCEL_TOKEN`, so the build never reads settings or env from the Vercel dashboard, and `vercel pull` is never used.
- Next.js functions list the files they ship in `filePathMap`, as paths relative to the repo root, instead of copying them into `.vercel/output`. So the deploy runs from the repo root, right after the build.
- `scripts/vercel-deploy.ts` checks that the project is `krew-web`, and refuses to run without `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. It never passes `--yes`. Before deploying, it:
  - validates the env it builds and injects with `createWebEnv` and `createInfraEnv`;
  - checks that the API URLs point at this PR's API preview (or, in production, the production API);
  - checks that the built files contain that API host and not the other one;
  - checks that no Vercel token or id is in any file it ships.
- The smoke test checks `/login`, because `/` redirects there when there is no session.
- OTLP export is off on Vercel. `OTEL_EXPORTER_OTLP_ENDPOINT` is not injected, and pino logs to stdout, which shows up in the Vercel logs.

### Preview, per PR

1. `bun run deploy -- all --pr <n>` deploys the API preview, then builds the web app pointed at `https://krew-api-pr-<n>.vercel.app` and deploys it to `https://krew-web-pr-<n>.vercel.app`. `bun run deploy -- web --pr <n>` deploys only the web app, against an API preview that already exists.
2. The API preview's `CORS_ORIGINS` and `WEB_APP_URL` include the web preview origin. The deploy waits until the API answers `/health` with `access-control-allow-origin` set to that origin.
3. The command posts or updates one comment on the PR per app with its URL.

A web preview never talks to the production API. Run the deploy again after a new push. `bun run deploy -- cleanup --pr <n>` deletes the PR's previews.

### Production

`bun run deploy -- web --prod`, from an up-to-date `main`, builds the app pointed at `https://krew-api.vercel.app`, deploys with `--prod`, and smoke-tests `/login` on both the new deployment and `https://krew-web-two.vercel.app`.

The first deploy to a new Vercel project becomes production, even without `--prod`. So the first `krew-web` deploy must be the production deploy from `main`. Deploy a preview only after that.

### Rollback

```sh
vercel rollback <previous-production-deployment-url> --scope kanasonkhgmailcoms-projects
```

Use `vercel rollback`, never `vercel promote` on a preview. Promoting rebuilds the deployment without the `--env` values that were passed at deploy time, which broke the API's production (#43).

### Sessions on `*.vercel.app`

`vercel.app` is on the Public Suffix List, so `krew-web-…vercel.app` and `krew-api-…vercel.app` are different sites. The API's session cookie is third-party to the web origin, and a browser keeps it only with `SameSite=None; Secure`. This is true for previews and for production. A custom domain shared by web and API removes the problem. Until then, login on a deployed web app may not keep its session.

## Env

| Name                          | When    | Preview                              | Production                        |
| ----------------------------- | ------- | ------------------------------------ | --------------------------------- |
| `NEXT_PUBLIC_APP_URL`         | build   | `https://krew-web-pr-<n>.vercel.app` | `https://krew-web-two.vercel.app` |
| `NEXT_PUBLIC_API_URL`         | build   | `https://krew-api-pr-<n>.vercel.app` | `https://krew-api.vercel.app`     |
| `API_INTERNAL_URL`            | both    | same as `NEXT_PUBLIC_API_URL`        | same as `NEXT_PUBLIC_API_URL`     |
| `LOG_LEVEL`                   | runtime | var `debug`                          | var `info`                        |
| `OTEL_SAMPLING_RATE`          | runtime | var `1`                              | var `0.1`                         |
| `OTEL_SERVICE_VERSION`        | runtime | commit SHA                           | commit SHA                        |
| `NODE_ENV`                    | runtime | `production`                         | `production`                      |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | —       | unset                                | unset                             |

`NEXT_PUBLIC_*` is inlined at build time, so every preview is its own build. `next.config.ts` validates `API_INTERNAL_URL` at build time, and `proxy.ts` reads it at runtime, so it is passed at both.

## Secrets and variables

The deploy reads `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_WEB_PROJECT_ID` from `.env.preview` or `.env.prod` and passes `VERCEL_WEB_PROJECT_ID` as `VERCEL_PROJECT_ID`. The web app has no secrets of its own. It reads `LOG_LEVEL` and `OTEL_SAMPLING_RATE` from the same files as the API. Every URL is computed by the deploy. See [docs/ci.md](../../docs/ci.md#credentials).

## Vercel project setup

Create `krew-web` once, in the team that owns `krew-api`:

- no Git connection;
- no environment variables (`GET /v9/projects/<id>/env` returns none);
- Deployment Protection off, so the smoke test and reviewers can open previews.

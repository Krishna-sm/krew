# CI and deploys

The repo is private, so GitHub Actions minutes are capped (2,000 a month). One workflow, [`ci.yml`](../.github/workflows/ci.yml), runs for every push to `main` and every PR event, and does each piece of work at most once.

```
changes ──> verify ──────────────────┬──> deploy-api        (deploy-api.yml)
        └─> storybook-tests ─────────┼──> deploy-web        (deploy-web.yml)
                                     └──> deploy-storybook  (deploy-storybook.yml)

closed / converted_to_draft / unlabeled ──> cleanup-api, cleanup-web, cleanup-storybook
```

| Job               | Runs when                                                                                        | Does                                                                                                                        |
| :---------------- | :----------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- |
| `changes`         | A push to `main`, a PR opened, pushed to, reopened or marked ready, or a `Preview:*` label added | `packages/deploy/src/cli/changes.ts` decides what the event needs, from the changed files and the PR's labels               |
| `verify`          | Every push and PR push. A PR marked ready or given a `Preview:*` label only when it deploys      | Format check, then catalog, components doc, lint, typecheck, tests and build. Docs-only changes stop after the format check |
| `storybook-tests` | Storybook or something it depends on changed                                                     | Builds and tests Storybook, and uploads the build for the deploy                                                            |
| `deploy-<app>`    | That app changed: on `main` to production, on a ready same-repo PR with its label to preview     | Needs `verify` (and Storybook needs its tests) in the same run                                                              |
| `cleanup-<app>`   | A PR with the app's label is closed or drafted, or the label is removed                          | Deletes the PR's preview. Needs no verify                                                                                   |

Adding any other label, such as `bug`, runs nothing but the skipped jobs.

## What counts as a change to an app

`changes.ts` reads each app's workspace dependencies from the `package.json` files, so a new package is picked up without editing a list. `@krew/eslint-config` is left out: a lint rule changes no build. `apps/web` depends on `@krew/api` for its typed client, so an API change deploys web too. An app also changes with the root `package.json`, `bun.lock`, `turbo.json`, `.github/actions/`, `ci.yml` and its own `deploy-<app>.yml`. Storybook also changes with `docs/brand/`, `apps/web/**/*.stories.tsx` and `apps/web/features/*/components/`. `Preview:web` deploys the API preview even when no API file changed, because the web preview talks to it.

A docs file is Markdown or anything under `docs/`, except `docs/components.md` and `docs/brand/`. Docs files never deploy an app, and a change made only of docs files stops `verify` after the format check.

## Shared setup

Every job runs `actions/checkout`, then [`.github/actions/setup`](../.github/actions/setup/action.yml). It pulls LFS objects (input `lfs`, on by default), installs Bun `1.4.3` and the workspace dependencies from a cache keyed on `bun.lock`, and installs the Vercel CLI when `vercel: "true"`. The Bun and Vercel CLI versions live only there. `verify` also caches `.turbo/cache`.

## Cancelling

A newer push to a PR cancels the older run's `verify` and `storybook-tests`. Runs on `main` never cancel. A label run gets its own group, because it deploys only its label's app and must not cancel a push run that deploys the others. Deploys keep their own per-app groups (`deploy-<app>-pr-<n>`, `deploy-<app>-prod`), so a cleanup cancels an in-flight preview of the same app.

## Images

[`build.yml`](../.github/workflows/build.yml) builds and pushes Docker images only on a `v*` tag or a manual run, never on a push.

App-specific deploy steps, secrets and rollback: [apps/api](../apps/api/README.md), [apps/web](../apps/web/README.md), [apps/storybook](../apps/storybook/README.md).

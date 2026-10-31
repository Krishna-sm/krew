# Storybook

The web Storybook for `@krew/ui`, plus any `*.stories.tsx` under `apps/web` (outside `node_modules` and `.next`).

This app only renders stories. Every `@krew/ui` story, docs page and test lives next to its source in `packages/ui/src`: components in `components/<name>/`, hooks in `hooks/<name>/`, illustrations in `illustration/`, and the brand and color foundations in `styles/` (see [docs/components.md](../../docs/components.md#web--krewui)). `.storybook/main.ts` loads `packages/ui/src/**/*.mdx` and `**/*.stories.tsx` from there. This app keeps:

- `.storybook/`: main config, preview, theme and global CSS
- `stories/Welcome.mdx` and `stories/mocks/` (for example the `next/image` mock)
- `scripts/`: the MDX text check and the Vercel deploy

```sh
bun run --cwd apps/storybook dev    # http://localhost:6006
bun run --cwd apps/storybook build  # storybook-static/
bun run --cwd apps/storybook test   # every story's play function and a11y check, light and dark
```

## Deploying to Vercel

`.github/workflows/deploy-storybook.yml` deploys Storybook to the Vercel project `krew-storybook`. Vercel never builds the repo. The project has no Git connection, no environment variables and no Deployment Protection, and the deploy passes no `--env`.

```
verify (ci.yml) + storybook (storybook.yml) → re-read the PR → download the tested build
  → build:vercel → vercel deploy --prebuilt → smoke the unique URL → alias → smoke the alias
```

- The deploy ships the `storybook-static` artifact the `storybook` job built and tested in the same run. It doesn't build again.
- `bun run build:vercel` (`scripts/vercel-output.ts`) copies `storybook-static/` into `.vercel/output/static` (Build Output API v3). Files under `/assets/` are content-hashed and served `immutable`. Everything else, including `sb-manager/` and `sb-addons/`, is revalidated on every request. An unknown path returns Vercel's 404, not the Storybook page.
- `scripts/vercel-deploy.ts` refuses to run without `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`, and checks that the project is `krew-storybook`. It fails if the token or an id appears anywhere in the output. It never passes `--yes`.
- Cleanup and the smoke test come from `@krew/deploy` (`packages/deploy`), shared with the API.

### Preview, per PR

1. Add the **`Preview:ui`** label to a non-draft PR from this repo.
2. The workflow runs CI and the Storybook test suite on the PR's commit, then deploys.
3. The deployment gets the alias `https://krew-storybook-pr-<n>.vercel.app`, and the workflow posts or updates one comment on the PR with the URL.

New pushes redeploy. Draft PRs never deploy, and marking one ready for review deploys it. Removing the label, converting the PR to draft, or closing it deletes the PR's deployments and its alias. Production is never touched.

A deploy is skipped when nothing Storybook depends on changed:

- `apps/storybook`, `packages/ui`, `packages/ui-shared`, `docs/brand`, `packages/deploy`
- `apps/web/**/*.stories.tsx`, `apps/web/features/*/components/**`
- the root `package.json`, `bun.lock`, `.github/actions/lfs-pull`
- `deploy-storybook.yml`, `storybook.yml` and `ci.yml`

`storybook.yml` still runs on its own for PRs that aren't deployed (drafts, PRs without `Preview:ui`, forks). It skips a ready PR labeled `Preview:ui`, because the deploy workflow runs the same suite on it. Keep its `paths:` a subset of the list above.

### Production

On a push to `main`, the workflow runs CI and the Storybook suite, deploys with `--prod`, and smoke-tests `/` and `/iframe.html` on both the new deployment and `https://krew-storybook.vercel.app`.

### Rollback

```sh
vercel rollback <previous-production-deployment-url> --scope kanasonkhgmailcoms-projects
```

Use `vercel rollback`, never `vercel promote` on a preview. `promote` rebuilds the deployment instead of pointing production at it, and that broke the API's production (#43).

## Secrets

Repository secrets, used only by the workflow:

| Name                          | Value                         |
| ----------------------------- | ----------------------------- |
| `VERCEL_TOKEN`                | Vercel access token           |
| `VERCEL_ORG_ID`               | Vercel team id (`team_…`)     |
| `VERCEL_STORYBOOK_PROJECT_ID` | `krew-storybook` id (`prj_…`) |

The workflow maps `VERCEL_STORYBOOK_PROJECT_ID` to `VERCEL_PROJECT_ID`. The repo-level `VERCEL_PROJECT_ID` is the API's.

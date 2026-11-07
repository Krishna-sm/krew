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

`bun run deploy -- storybook --pr <n>` or `--prod` (see [docs/ci.md](../../docs/ci.md)) deploys Storybook to the Vercel project `krew-storybook` from your machine. Vercel never builds the repo. The project has no Git connection, no environment variables and no Deployment Protection, and the deploy passes no `--env`.

```
bun run verify (Storybook tests included) → storybook build
  → build:vercel → vercel deploy --prebuilt → smoke the unique URL → alias → smoke the alias
```

- The deploy builds `storybook-static` itself. The tests that ran in `bun run verify` used the same commit, because the deploy refuses a tree that didn't pass.
- `bun run build:vercel` (`scripts/vercel-output.ts`) copies `storybook-static/` into `.vercel/output/static` (Build Output API v3). Files under `/assets/` are content-hashed and served `immutable`. Everything else, including `sb-manager/` and `sb-addons/`, is revalidated on every request. An unknown path returns Vercel's 404, not the Storybook page.
- `scripts/vercel-deploy.ts` refuses to run without `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`, and checks that the project is `krew-storybook`. It fails if the token or an id appears anywhere in the output. It never passes `--yes`.
- Cleanup and the smoke test come from `@krew/deploy` (`packages/deploy`), shared with the API.

### Preview, per PR

1. `bun run deploy -- storybook --pr <n>` builds and deploys the PR's commit.
2. The deployment gets the alias `https://krew-storybook-pr-<n>.vercel.app`, and the command posts or updates one comment on the PR with the URL.

Run it again after a new push. `bun run deploy -- cleanup --pr <n>` deletes the PR's deployments and its alias. Production is never touched.

### Production

`bun run deploy -- storybook --prod`, from an up-to-date `main`, deploys with `--prod` and smoke-tests `/` and `/iframe.html` on both the new deployment and `https://krew-storybook.vercel.app`.

### Rollback

```sh
vercel rollback <previous-production-deployment-url> --scope kanasonkhgmailcoms-projects
```

Use `vercel rollback`, never `vercel promote` on a preview. `promote` rebuilds the deployment instead of pointing production at it, and that broke the API's production (#43).

## Secrets

The deploy reads `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_STORYBOOK_PROJECT_ID` from `.env.preview` or `.env.prod` and passes `VERCEL_STORYBOOK_PROJECT_ID` as `VERCEL_PROJECT_ID`. See [docs/ci.md](../../docs/ci.md#credentials).

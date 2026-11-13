# Checks and deploys

Everything runs on a developer's machine. GitHub keeps the code, branches, PRs and issues, and runs no workflow on a push, PR or label. The repo is private, its Actions minutes are capped, and they ran out (#216).

```
git commit ──> pre-commit: catalog, components doc, lint-staged, lint + typecheck + test
git push   ──> pre-push:   the full gate below, unless this exact tree already passed
                           + every "Closes #N" in the pushed commits names an open issue
bun run deploy <app> ──> refuses unless the tree passed the gate (and, for --prod, is origin/main)
```

## The gate

`bun run verify` runs, from the repo root:

1. `format:check`
2. `check:deps`
3. `check:components-doc`
4. `lint`
5. `typecheck`
6. `test` (Storybook's browser tests included, so Playwright's Chromium must be installed once: `bunx playwright install chromium`)
7. `build`

It refuses to run with uncommitted changes, because it would test files you aren't pushing. When every step passes, it records the commit's tree hash in `.git/krew-verified-trees`, shared by every worktree. Turbo's cache keeps a second run fast.

`.husky/pre-push` runs the gate for the commit you push when its tree isn't recorded yet. A branch you push without checking it out (`git push origin other-branch`) must be verified first. The hook also reads every `Closes`, `Fixes` or `Resolves #N` in the commits not yet on any remote and fails when that issue is closed or doesn't exist.

`bun run push` runs the gate if needed, then `git push` with any arguments you pass (`bun run push -- -u origin feat/x`).

## Never skip the hooks

`git commit -n`, `--no-verify` on a commit or push, `HUSKY=0`, and pointing `core.hooksPath` elsewhere all skip the checks.

- Agents can't: `.claude/settings.json` runs `packages/deploy/src/cli/block-hook-bypass.ts` before every Bash command and blocks those forms. Its cases are in `hook-bypass.test.ts`.
- People can, because git lets anyone skip their own hooks. Don't. A hook that fails reports what to fix.

## Deploys

```sh
bun run env:pull -- --target preview      # once, then fill in what it lists
bun run deploy -- api --pr 215            # or web, storybook, all
bun run deploy -- cleanup --pr 215        # delete PR 215's previews and its Neon branch

bun run env:pull -- --target production
bun run deploy -- all --prod              # from an up-to-date main; asks before it runs
```

`bun run deploy` runs the same steps the old workflows ran, from `packages/deploy/src/deploy-plan.ts`:

| App       | Preview (`--pr <n>`)                                                                                                                                      | Production (`--prod`)                                                                  |
| :-------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------- |
| api       | Neon branch `pr-<n>` → migrate it → bundle → deploy → smoke `/health` → alias `krew-api-pr-<n>.vercel.app` → PR comment. CORS allows the PR's web preview | Migrate the prod database → bundle → deploy → smoke `/health` on `krew-api.vercel.app` |
| web       | Build against the API preview → deploy → smoke `/login` → alias `krew-web-pr-<n>.vercel.app` → wait until the API preview allows that origin → PR comment | Build against the prod API → deploy → smoke `/login` on `krew-web-two.vercel.app`      |
| storybook | Build Storybook → deploy → smoke `/` and `/iframe.html` → alias `krew-storybook-pr-<n>.vercel.app` → PR comment                                           | Same, then smoke `krew-storybook.vercel.app`                                           |

`all` deploys api, then web, then storybook, so the web preview finds its API preview.

Before it deploys, `deploy` checks that:

- the working tree is clean
- the commit's tree passed `bun run verify`
- for `--prod`: the branch is `main` and is the same commit as `origin/main` after a fetch
- for `--prod`: you type `deploy production` when it asks (it says when the prod migration will run)

Previews keep the `pr-<n>` names, so a preview is tied to a PR number and `cleanup` removes it. Nothing removes a preview on its own any more: run `cleanup` when the PR closes.

## Credentials

Deploys read `.env.preview` or `.env.prod` at the repo root, never `.env`. Both are gitignored and written with mode 600. Next.js and Bun don't load either file on their own, unlike `.env.production.local`.

`bun run env:pull -- --target <preview|production>` fills each file without overwriting a key that's already there:

- GitHub **variables** (repo level and the `preview` or `production` Environment) are copied through the GitHub API. No Actions minutes are used.
- The Vercel org and project ids are looked up from `VERCEL_TOKEN` once it's in the file.
- GitHub **secrets** can't be read back, so it lists each one that's missing and where to get it.

`bun run env:pull -- --target production --check` lists what's present and missing without changing the file. It never prints a value.

| Key                                                                                                                                                             | Preview  | Production | Where it comes from                                                                                          |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------: | :--------: | :----------------------------------------------------------------------------------------------------------- |
| `VERCEL_TOKEN`                                                                                                                                                  |    ✓     |     ✓      | vercel.com/account/tokens                                                                                    |
| `VERCEL_ORG_ID`, `VERCEL_*_PROJECT_ID`                                                                                                                          |    ✓     |     ✓      | `env:pull`, from the token                                                                                   |
| `BETTER_AUTH_SECRET`                                                                                                                                            |    ✓     |     ✓      | The value in use. A new production value signs every user out. Preview can be new: `openssl rand -base64 48` |
| `SMTP_PASS`                                                                                                                                                     |    ✓     |     ✓      | The Gmail App Password of `SMTP_USER`                                                                        |
| `NEON_API_KEY`                                                                                                                                                  |    ✓     |            | console.neon.tech, scoped to `krew-preview`                                                                  |
| `DATABASE_URL`                                                                                                                                                  |          |     ✓      | `krew-prod` pooled URL (`-pooler` host)                                                                      |
| `DATABASE_MIGRATION_URL`                                                                                                                                        |          |     ✓      | `krew-prod` direct URL                                                                                       |
| `FIREBASE_API_SERVICE_ACCOUNT`                                                                                                                                  | optional |  optional  | Firebase service account JSON. Not set in GitHub today, so the API's release route returns no release        |
| `FIREBASE_SERVICE_ACCOUNT`                                                                                                                                      |          |  optional  | Firebase service account JSON for `distribute:android`. Without it, `firebase login` is used                 |
| `CORS_ORIGINS`, `WEB_APP_URL`, `LOG_LEVEL`, `OTEL_SAMPLING_RATE`, `OTP_CHANNEL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `EMAIL_FROM`, `FIREBASE_ANDROID_APP_ID` |    ✓     |     ✓      | `env:pull`, from GitHub variables                                                                            |
| `NEON_PROJECT_ID`                                                                                                                                               |    ✓     |            | `env:pull`, from GitHub variables                                                                            |
| `RELEASE_API_URL`, `FIREBASE_TESTER_GROUPS`                                                                                                                     |          |  optional  | `env:pull`, from GitHub variables. Used by `distribute:android`                                              |

`deploy` computes the rest: `BETTER_AUTH_URL`, the preview's `WEB_APP_URL` and extra CORS origin, `NEXT_PUBLIC_*` and `API_INTERNAL_URL`, and `OTEL_SERVICE_VERSION` (the commit SHA).

## Android

```sh
bun run distribute:android -- --version 1.2.0
```

It builds the release APK as `1.2.0` and sends it to the tester group. The build number is the minutes since 2026-01-01, so every build is higher than the last. It reads `RELEASE_API_URL`, `FIREBASE_ANDROID_APP_ID` and `FIREBASE_TESTER_GROUPS` from `.env`, overridden by `.env.prod`. `bun run distribute:android:ui -- --version 1.2.0` sends the on-device Storybook (`app.krew.ui`) the same way, to `FIREBASE_ANDROID_STORYBOOK_APP_ID`. See [apps/mobile/AGENTS.md](../apps/mobile/AGENTS.md#distributing-test-builds).

## Review

The AI review ran in CI. Run it from Claude Code before you merge:

```
/review:review <PR number>
```

## Images

[`build.yml`](../.github/workflows/build.yml) builds and pushes Docker images. It runs only when started by hand (Actions → Build & Push Images → Run workflow), and that spends minutes.

App-specific deploy notes and rollback: [apps/api](../apps/api/README.md), [apps/web](../apps/web/README.md), [apps/storybook](../apps/storybook/README.md).

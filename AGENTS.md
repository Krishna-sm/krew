# krew

Bun + Turborepo monorepo for an internal HR and attendance app. Product, architecture and design live in [docs/](docs/README.md).

## Layout

| Path                         | What it is                                                                                                 |
| :--------------------------- | :--------------------------------------------------------------------------------------------------------- |
| `apps/api`                   | Hono API: Bun locally and in Docker, Node serverless on Vercel (read `apps/api/AGENTS.md` first)           |
| `apps/web`                   | Next.js admin panel (read `apps/web/AGENTS.md` first)                                                      |
| `apps/mobile`                | Expo app (read `apps/mobile/AGENTS.md` first)                                                              |
| `apps/storybook`             | Web Storybook for `@krew/ui`                                                                               |
| `packages/ui`                | `@krew/ui`: web components                                                                                 |
| `packages/ui-native`         | `@krew/ui-native`: React Native components                                                                 |
| `packages/ui-shared`         | `@krew/ui-shared`: design tokens and logic both UI packages share, per subpath                             |
| `packages/email`             | `@krew/email`: React Email templates and the Nodemailer SMTP sender (read its README)                      |
| `packages/env`               | `@krew/env`: zod env schemas per app                                                                       |
| `packages/locals`            | `@krew/locals`: type-safe i18n for web, mobile, and api (read `packages/locals/README.md`)                 |
| `packages/db`                | `@krew/db`: Drizzle schema and client                                                                      |
| `packages/infra`             | `@krew/infra`: domain errors, validation, forms, and o11y (read `docs/infra.md` first)                     |
| `packages/deploy`            | `@krew/deploy`: Vercel deploy, preview cleanup and smoke tests                                             |
| `packages/devtools`          | `@krew/devtools`: TS Language Server plugin for `@krew/locals`, local debugging CLIs (see Debugging below) |
| `packages/typescript-config` | Shared tsconfig bases                                                                                      |

## Commands

Run from the repo root. Use `bun`/`bunx`, never npm or yarn.

```sh
bun install
bun run format:check          # prettier
bun run check:deps            # shared versions go through the Bun catalog
bun run check:components-doc  # every component has a docs/components.md section; web ones also a story, .mdx and test (pre-commit runs it)
bun run lint
bun run typecheck
bun run test
bun run build
bun run verify                # all of the above in order; records the tree so the push hook skips it
bun run push                  # verify if needed, then git push
bun run deploy -- <api|web|storybook|all> --pr <n> | --prod   # see docs/ci.md
```

Run lint, typecheck and test before you say a change is done. GitHub runs no CI: the git hooks and `bun run deploy` do it all locally ([docs/ci.md](docs/ci.md)).

## Debugging

Read these before guessing at a runtime bug.

```sh
bun run logs -- --level warn -n 50     # api/web logs from .logs/ (needs LOG_DIR in .env); --service api|web, --grep, --follow, --json
bun run logs:prod -- --level error --since 1h   # production API logs through the Vercel CLI
bun run db:status                       # applied vs pending migrations, edited migration files, row counts
bun run db:query "select * from role"   # one statement in a read-only transaction; --json
```

`db:status` and `db:query` take `--target prod`, which reads `PROD_DATABASE_URL` from `.env` and asks before it connects. Run them against prod only when the developer says so.

## Rules

- **Before you write or modify backend routes, API handlers, or database updates, read [docs/infra.md](docs/infra.md)**. Use domain errors (`DomainError`, `NotFoundError`, etc.), `mapDomainErrorToHttp`, and validation helpers (`commaSeparatedArray`, `buildRowPatch`) from `@krew/infra` instead of ad-hoc error shapes or manual diffs.
- **Before you use, change or add a UI component, read [docs/components.md](docs/components.md)**. Use an existing component before writing markup, and ship a new or changed component's test, story and doc section in the same PR.
- **Button text comes from [docs/glossary.md](docs/glossary.md)**: a general verb as `t("common.actions.<verb>")`, no entity name, and no label change while loading. `krew/button-label` enforces it on web and mobile.
- **Before you open an issue or a PR, read [docs/git-labels.md](docs/git-labels.md)**. A feature or bug-fix PR needs an issue.
- **Binary files go through Git LFS** (see `.gitattributes` and [docs/README.md](docs/README.md#git-lfs)). Never commit an image, font or video while `git-lfs` is missing.
- **Never skip the git hooks**: no `git commit -n`, no `--no-verify`, no `HUSKY=0`, no `core.hooksPath` override. They are the only CI. A Claude Code hook blocks these for agents.
- Deploys: [docs/ci.md](docs/ci.md) and [apps/api/README.md](apps/api/README.md). Run a production deploy or `--target prod` database command only when the developer says so.

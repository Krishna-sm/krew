# @krew/devtools

Local debugging CLIs and developer tools for the Krew monorepo.

## Capabilities

### 1. TypeScript Language Service Plugin (`@krew/devtools/ts-plugin`)

Enhances the IDE experience across `apps/web`, `apps/mobile`, and `apps/api` for `@krew/locals` translation calls:

- **Hover QuickInfo**: Hovering over `t("namespace.key")` or the key string shows the evaluated translation string from the default locale (`en`), its namespace/key metadata, alternate locale translations (`hi`), and parameter placeholders.
- **In-Editor Diagnostics**: Typing an invalid key produces an error squiggle with fuzzy suggestions (e.g. `auth.signInTitl` -> `auth.signInTitle`).
- **Parameter Validation**: Flags errors if a translation string contains interpolation parameters (`{name}`) but params are omitted.

#### Setup

Registered automatically in `packages/typescript-config/base.json`:

```json
{
  "compilerOptions": {
    "plugins": [
      {
        "name": "@krew/devtools/ts-plugin"
      }
    ]
  }
}
```

tsserver loads plugins with Node10 resolution, which ignores `package.json` `exports`. `ts-plugin/package.json` points that subpath at `dist/ts-plugin.cjs`, so keep it. `bun install` builds `dist/` through `prepare`. Run `bun run build` here after you change the plugin, then **TypeScript: Restart TS Server**. VS Code must use the workspace TypeScript version.

### 2. Database Inspection

```sh
bun run db:status                       # applied vs pending migrations, edited migration files, row counts
bun run db:query "select * from role"   # one statement in a read-only transaction; --json
```

### 3. Log Streaming & Filtering

```sh
bun run logs -- --level warn -n 50     # api/web logs from .logs/ (needs LOG_DIR in .env); --service api|web, --grep, --follow, --json
bun run logs:prod -- --level error --since 1h   # production API logs through the Vercel CLI
```

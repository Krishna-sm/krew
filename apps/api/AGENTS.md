# @krew/api

Hono API server (Bun locally and in Docker, Node serverless on Vercel). Read [docs/infra.md](../../docs/infra.md) before writing routes, validation, or database queries.

## Layout

| Path                | What it is                                                                                       |
| :------------------ | :----------------------------------------------------------------------------------------------- |
| `src/app.ts`        | `createApp`: middleware, public routes (`/health`, `/api/auth/*`) and `/api/v1` behind a session |
| `src/services.ts`   | `createServices({ db })`: builds each feature module and wraps its services in `traced()`        |
| `src/controllers/*` | Route factories (`createMeRoutes(services)`) that call services and return JSON                  |
| `src/middleware/*`  | Session auth, request logging, the app-wide error handler                                        |
| `src/types.ts`      | `PublicEnv` and `UserEnv` context variables                                                      |

Business logic lives in a feature package (`packages/features/<name>/server`), never in this app: a repository interface, a `Drizzle<Name>Repository`, a `<Name>Service` class, and `create<Name>Module(db)` wiring them. A new resource: build its feature module, add it to `services.ts`, add a controller factory under `controllers/`, and `.route("/<resource>", ...)` on the `v1` app in `app.ts`.

## Rules

- Throw typed `DomainError` subclasses (`NotFoundError`, `ValidationError`, `ConflictError`, `AuthenticationError`, `AuthorizationError`) from `@krew/infra/errors`.
- Map domain errors to HTTP responses with `mapDomainErrorToHttp`. Never return ad-hoc error shapes.
- Use `commaSeparatedArray` for comma-delimited query parameters and `buildRowPatch(before, after)` for Drizzle `.set(patch)` updates.
- Use `createLogger` from `@krew/infra/o11y` (no `console.log`).
- Permissions and scope checks live in [docs/architecture.md](../../docs/architecture.md#4-permissions-rbac--scope). Server-side business rules live in [docs/architecture.md](../../docs/architecture.md#5-rules-that-must-run-on-the-server).
- Deployments and environment variables live in [README.md](./README.md).

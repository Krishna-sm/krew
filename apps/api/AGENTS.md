# @krew/api

Hono API server (Bun locally and in Docker, Node serverless on Vercel). Read [docs/infra.md](../../docs/infra.md) before writing routes, validation, or database queries.

## Layout

| Path                | What it is                                                                                                 |
| :------------------ | :--------------------------------------------------------------------------------------------------------- |
| `src/app.ts`        | `createApp`: middleware, public routes (`/health`, `/api/auth/*`) and `/api` behind a session              |
| `src/services.ts`   | `createServices({ db, releaseProvider })`: builds each feature module and wraps its services in `traced()` |
| `src/controllers/*` | Route factories (`createMeRoutes(services)`) that call services and return JSON                            |
| `src/middleware/*`  | Session auth (loads `c.var.actor`), `withPolicy`, `validate`, request logging, the error handler           |
| `src/types.ts`      | `PublicEnv` and `UserEnv` context variables                                                                |

Business logic lives in a feature package (`packages/features/<name>/server`), never in this app: a repository interface, a `Drizzle<Name>Repository`, a `<Name>Service` class, and `create<Name>Module(db)` wiring them. A new resource: build its feature module, add it to `services.ts`, add a controller factory under `controllers/`, and `.route("/<resource>", ...)` on the signed-in `api` app in `app.ts`. Add the resource and its actions to `ruleSetSchema` in `@krew/contracts-access-control`, and seed its grants in a migration (see [docs/access-control.md](../../docs/access-control.md)).

## Rules

- Validate every input with `validate(target, schema)` from `src/middleware/validate.ts` and read it with `c.req.valid(target)`. Never `parse`/`safeParse` in a controller or a feature service. Guard every route with `withPolicy(resource, action)` from `src/middleware/policy.ts`; never compare a role name (ESLint enforces it). See [docs/infra.md](../../docs/infra.md#route-validation-appsapi).
- Each route's response shape is a strict schema in its `@krew/contracts-*` package. A `.test-d.ts` beside the controller pins request and response types to the contract, and the controller tests parse each response with its schema.
- Throw typed `DomainError` subclasses (`NotFoundError`, `ValidationError`, `ConflictError`, `AuthenticationError`, `AuthorizationError`) from `@krew/infra/errors`.
- Map domain errors to HTTP responses with `mapDomainErrorToHttp`. Never return ad-hoc error shapes.
- Use `commaSeparatedArray` for comma-delimited query parameters and `buildRowPatch(before, after)` for Drizzle `.set(patch)` updates.
- Use `createLogger` from `@krew/infra/o11y` (no `console.log`).
- Permissions and scope checks live in [docs/access-control.md](../../docs/access-control.md). Server-side business rules live in [docs/architecture.md](../../docs/architecture.md#5-rules-that-must-run-on-the-server).
- Deployments and environment variables live in [README.md](./README.md).

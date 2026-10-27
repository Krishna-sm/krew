# @krew/api

Hono API server (Bun locally and in Docker, Node serverless on Vercel). Read [docs/infra.md](../../docs/infra.md) before writing routes, validation, or database queries.

## Rules

- Throw typed `DomainError` subclasses (`NotFoundError`, `ValidationError`, `ConflictError`, `AuthenticationError`, `AuthorizationError`) from `@krew/infra/errors`.
- Map domain errors to HTTP responses with `mapDomainErrorToHttp`. Never return ad-hoc error shapes.
- Use `commaSeparatedArray` for comma-delimited query parameters and `buildRowPatch(before, after)` for Drizzle `.set(patch)` updates.
- Use `createLogger` from `@krew/infra/o11y` (no `console.log`).
- Permissions and scope checks live in [docs/architecture.md](../../docs/architecture.md#4-permissions-rbac--scope). Server-side business rules live in [docs/architecture.md](../../docs/architecture.md#5-rules-that-must-run-on-the-server).
- Deployments and environment variables live in [README.md](./README.md).

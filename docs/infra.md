# Infrastructure (`@krew/infra`)

Read this before writing backend routes, database updates, validation logic, form handlers, or logging. It documents the shared infrastructure primitives provided by `@krew/infra`.

---

## Rules

- **Use domain errors:** Throw typed `DomainError` subclasses (`NotFoundError`, `ValidationError`, `ConflictError`, `AuthenticationError`, `AuthorizationError`) in domain/service logic. Never throw generic `Error` or return ad-hoc error shapes.
- **Standard HTTP error mapping:** Use `mapDomainErrorToHttp` to convert domain errors into standardized `{ status, code, message, details? }` responses in API routes or global error handlers.
- **Route input and output:** Validate every request input at the route with `validate(target, schema)` and read it with `c.req.valid(target)`. Controllers and feature services never call `parse`/`safeParse`; architectural lint rules enforce it. Each route's response shape is a schema in its `@krew/contracts-*` package. See [Route validation](#route-validation-appsapi).
- **Query array parameters:** Use `commaSeparatedArray` when parsing comma-delimited strings from query parameters (e.g. `?status=pending,approved`) into typed Zod arrays.
- **Database updates:** Use `buildRowPatch(before, after)` when updating rows in Drizzle via `.set(patch)`. It skips unchanged fields and updates modified JSON/array columns atomically.
- **Form validation:** Use `createZodResolver(schema, messages)` for form validation requiring exhaustive, typed error messages validated against the schema AST.
- **Structured logging:** Use `createLogger` from `@krew/infra/o11y`. Lint and architecture guidelines prohibit raw `console.log`.

---

## At a Glance

| Module            | Source Directory                 | Key Exports                                                                                                                             | Primary Use                                         |
| :---------------- | :------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------- |
| **Errors**        | `packages/infra/src/errors/`     | `DomainError`, `NotFoundError`, `ValidationError`, `ConflictError`, `AuthenticationError`, `AuthorizationError`, `mapDomainErrorToHttp` | Domain & API error handling                         |
| **Validation**    | `packages/infra/src/validation/` | `commaSeparatedArray`, `buildRowPatch`                                                                                                  | Query string preprocessing & Drizzle update patches |
| **Forms**         | `packages/infra/src/forms/`      | `createZodResolver`, `createErrorMapper`, `validateMessagesAgainstSchemaAST`                                                            | Type-safe form error mapping & validation           |
| **Observability** | `packages/infra/src/o11y/`       | `createLogger`, `startO11y`, `traced`, `addTraceAttribute`                                                                              | Pino structured logging & OpenTelemetry tracing     |

---

## 1. Errors & HTTP Mapping

Standard error classes derived from `DomainError`. Each error carries a machine-readable string `code`, a human-readable `message`, and optional structured `details`.

### Error Hierarchy

| Error Class           | HTTP Status | Typical Use Case                                |
| :-------------------- | :---------: | :---------------------------------------------- |
| `ValidationError`     |    `400`    | Invalid user input or failed schema checks      |
| `AuthenticationError` |    `401`    | Missing or expired auth session/token           |
| `AuthorizationError`  |    `403`    | Insufficient permissions or scope               |
| `NotFoundError`       |    `404`    | Requested record or entity not found            |
| `ConflictError`       |    `409`    | Unique constraint violations or state conflicts |
| `DomainError` (base)  |    `500`    | Unhandled domain errors                         |

### Minimal Usage

#### Throwing in Domain Logic

```ts
import { NotFoundError, ConflictError } from "@krew/infra/errors"

export async function approveLeaveRequest(requestId: string) {
  const request = await findLeaveRequest(requestId)
  if (!request) {
    throw new NotFoundError(
      "LEAVE_NOT_FOUND",
      `Leave request ${requestId} was not found`,
      { requestId }
    )
  }

  if (request.status !== "pending") {
    throw new ConflictError(
      "INVALID_STATUS_TRANSITION",
      "Only pending requests can be approved",
      { currentStatus: request.status }
    )
  }

  // perform update...
}
```

#### Mapping to HTTP in Hono

```ts
import { Hono } from "hono"
import type { StatusCode } from "hono/utils/http-status"
import { DomainError, mapDomainErrorToHttp } from "@krew/infra/errors"

const app = new Hono()

app.onError((err, c) => {
  if (err instanceof DomainError) {
    const { status, ...body } = mapDomainErrorToHttp(err)
    return c.json(body, status as StatusCode)
  }

  return c.json(
    { code: "INTERNAL_ERROR", message: "Internal server error" },
    500
  )
})
```

---

## 2. Validation Helpers

### Route validation (`apps/api`)

`validate(target, schema)` in `apps/api/src/middleware/validate.ts` wraps `@hono/zod-validator`. It covers `json`, `query`, `param`, `header` and `form`. The schemas come from the feature's `@krew/contracts-*` package, and the handler reads typed, already-parsed data:

```ts
.patch(
  "/:id",
  withPolicy("departments", "edit"),
  validate("param", departmentIdParamSchema),
  validate("json", updateDepartmentSchema),
  async (c) =>
    c.json(
      await services.departments.updateDepartment(
        c.req.valid("param").id,
        c.req.valid("json")
      )
    )
)
```

Every validation failure returns the same `400`, so a client handles it once:

```json
{
  "code": "INVALID_INPUT",
  "message": "Invalid json",
  "details": { "target": "json", "issues": [] }
}
```

The `json` target also rejects a body sent without an `application/json` content-type, and a malformed JSON body, with `INVALID_INPUT`. A feature service takes the schema's `z.output<>` type and trusts it: no trimming, case changes or re-checks the schema already made.

Responses follow the contract too. Each route has a strict response schema for the wire shape (dates as ISO strings) in its contract package. A `.test-d.ts` beside the controller asserts, through the Hono client types, that each route's request and response types equal the contract types. The controller tests parse each response with its schema.

### `commaSeparatedArray`

Preprocesses query parameters that arrive as comma-separated strings (e.g. `?roles=admin,manager` or `?ids=1,2,3`) into typed arrays. Also accepts arrays directly.

#### Minimal Usage

```ts
import { z } from "zod"
import { commaSeparatedArray } from "@krew/infra/validation"

export const listEmployeesQuerySchema = z.object({
  roles: commaSeparatedArray(
    z.enum(["admin", "manager", "employee"])
  ).optional(),
  departmentIds: commaSeparatedArray(z.string()).optional(),
})

// Input:  { roles: "admin, manager" }
// Output: { roles: ["admin", "manager"] }
```

### `buildRowPatch`

Computes a column-level patch for Drizzle database updates (`db.update(table).set(patch)`). Compares top-level keys using deep equality and skips unchanged values. Nested objects or arrays are treated atomically (a partial inner change replaces the entire column).

#### Minimal Usage

```ts
import { buildRowPatch } from "@krew/infra/validation"
import { db } from "@krew/db"
import { employees } from "@krew/db/schema"
import { eq } from "drizzle-orm"

const existingEmployee = await getEmployee(id)
const updatedValues = {
  ...existingEmployee,
  department: "Engineering", // changed
  skills: ["TypeScript", "React"], // unchanged deep value
}

const patch = buildRowPatch(existingEmployee, updatedValues)
// patch is: { department: "Engineering" }

if (Object.keys(patch).length > 0) {
  await db.update(employees).set(patch).where(eq(employees.id, id))
}
```

---

## 3. Forms & Resolvers

Provides exhaustive, type-safe error message mapping for React Hook Form schemas, ensuring all checks defined in a Zod schema have corresponding user-facing messages.

### Minimal Usage

```ts
import { z } from "zod"
import { createZodResolver } from "@krew/infra/forms"
import { useForm } from "react-hook-form"

const loginSchema = z.object({
  email: z.string().min(1).email(),
})

export function LoginForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: createZodResolver(loginSchema, {
      email: {
        required: "Email is required",
        invalid_string: "Enter a valid email address",
      },
    }),
  })

  // ...
}
```

---

## 4. Observability (`o11y`)

Provides a structured Pino logger and OpenTelemetry instrumentation for Bun locally and Node serverless functions on Vercel.

### Minimal Usage

```ts
import { createLogger } from "@krew/infra/o11y"

const logger = createLogger("krew-api", "info")

logger.info({ employeeId: "emp_123" }, "Employee punched in")
```

### Tracing services

Wrap a service in `traced(service, "Name")` and every method call becomes a span named `Name.method`, nested under the HTTP request span. A thrown or rejected error marks the span as failed and, for a `DomainError`, records its `code` as `error.code`. Use `addTraceAttribute(key, value)` to tag the active request span, for example with `user.id`.

```ts
import { traced } from "@krew/infra/o11y"

export const createServices = ({ db }: { db: Database }) => ({
  users: traced(createUserService(db), "UserService"),
})
```

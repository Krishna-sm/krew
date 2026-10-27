# Architecture

> How **Krew** is put together: stack, repo layout, auth, permissions and hosting.
> The database schema is **not** here. Each feature defines its own tables when it is built (see [How features add schema](#7-how-features-add-schema)).

---

## 1. Stack

| Layer     | Choice                                                                                                | Why                                                                       |
| :-------- | :---------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------ |
| Mobile    | **Expo (React Native)** + Expo Router, EAS Build, EAS Update                                          | One TypeScript codebase for iOS + Android; OTA fixes without store review |
| Mobile UI | NativeWind v4, react-native-reusables, Reanimated, @gorhom/bottom-sheet, expo-haptics, Phosphor icons | See [design.md](./design.md)                                              |
| API       | **Hono** + Hono RPC (`hc` client) + `@hono/zod-validator`                                             | End-to-end types without a second RPC layer (no tRPC on top)              |
| Auth      | **Better Auth** (phone OTP plugin, Expo plugin)                                                       | Works with Hono, Expo and the admin web; invite-only sign-in              |
| Database  | **Postgres** + **Drizzle ORM** + drizzle-kit migrations                                               | Typed queries, SQL-first migrations                                       |
| Admin web | **Vite + React + TanStack Router** + shadcn/ui (Next.js also fine if the team prefers it)             | Behind login, no SEO, no need for server components                       |
| Monorepo  | **Turborepo** + Bun workspaces                                                                        | Shared contract, tokens and DB package                                    |

**Not used, on purpose**

- No Supabase RLS / direct DB access from the app. The app only talks to the API; the API is the only thing that talks to Postgres. All permission checks live in one place (§4).
- No tRPC. Hono RPC already gives typed routes.
- No shared UI components between web and mobile (Tamagui / react-native-web). Only **tokens** are shared.

---

## 2. Repo Layout

```
apps/
  mobile/      → Expo app (employee + manager)
  admin/       → Admin web panel (roles, policies, holidays, employees)
  api/         → Hono server
packages/
  contract/    → Zod schemas, shared types, enums, permission catalog
  db/          → Drizzle client, schema files (one per feature), migrations
  tokens/      → Colors, type, spacing, radius (consumed by mobile + admin)
```

Rules

- `contract` owns enums and request/response shapes. `api`, `mobile` and `admin` import from it. Only `db` keeps its own copy of enums (as `pgEnum`).
- `api` exports `type AppType = typeof app` so `mobile` and `admin` get a typed `hc<AppType>()` client.
- `tokens` is the single source for design values ([design.md §7](./design.md#7-token-source-of-truth)).

---

## 3. Auth (Better Auth)

- **Sign-in:** phone OTP only (Better Auth `phoneNumber` plugin). No passwords, no self sign-up. `send-otp` and `verify` answer `400 NO_ACCOUNT_FOR_PHONE` for a number with no active `user` row, so an unknown number never gets a code or an account. Numbers are stored and sent as E.164 (`+919988776655`).
- **OTP:** 6 digits, valid 10 minutes, 3 wrong attempts burn the code. In production, 3 sends and 5 verifies per client per 10 minutes.
- **Delivery:** behind the `OtpSender` interface. Until an SMS provider exists, `consoleOtpSender` writes the code to the API's stdout only (never pino, which exports to OpenTelemetry).
- **First user:** `bun run db:seed:super-admin` creates the one `super_admin` (override with `SEED_SUPER_ADMIN_NAME` / `_EMAIL` / `_PHONE`). A partial unique index allows only one `super_admin` row.
- **Mobile:** `@better-auth/expo` client, session stored in `expo-secure-store`. The Hono RPC client sends the session cookie from `authClient.getCookie()`.
- **Admin web:** same Better Auth instance, cookie session.
- **Employee record is separate from the auth user.** Better Auth owns `user` / `session` / `account` / `verification`. HR data (manager, office, status) lives in our own tables, linked by `user_id`.

The auth feature lives in `packages/features/auth` (`@krew/feature-auth/server`): `createAuth(db, { secret, baseURL, trustedOrigins, otpSender })`. `apps/api/src/auth.ts` composes it and `createApp` mounts it at `/api/auth/*`.

---

## 4. Permissions (RBAC with scope)

**Model:** role → list of `(permission, scope)` grants.

- **Permission catalog lives in code** (`packages/contract/permissions.ts`) — the admin panel can only pick from this list.
- **Roles and their grants live in the DB**, so an admin can edit them from the admin panel. Three system roles are seeded: Employee, Manager, Admin.
- **Scope:** `own` (my records) · `team` (people whose `manager_id` is me) · `all`.

```ts
// packages/contract/permissions.ts
export const PERMISSIONS = [
  "attendance:punch",
  "attendance:read",
  "attendance:review", // regularization approve/reject
  "leave:apply",
  "leave:read",
  "leave:review", // approve/reject
  "employee:read",
  "employee:manage", // invite, edit, deactivate
  "role:manage",
  "policy:manage", // leave types, holidays, office, work hours
  "feedback:anonymous:read",
  "audit:read",
] as const

export type Permission = (typeof PERMISSIONS)[number]
export type Scope = "own" | "team" | "all"
```

| Role     | Typical grants                                                                                                      |
| :------- | :------------------------------------------------------------------------------------------------------------------ |
| Employee | `attendance:punch` own, `attendance:read` own, `leave:apply` own, `leave:read` own, `employee:read` all (directory) |
| Manager  | Employee grants + `attendance:read` team, `attendance:review` team, `leave:read` team, `leave:review` team          |
| Admin    | Everything, scope `all`                                                                                             |

**Hard rules the API enforces regardless of grants**

1. A `*:review` permission never applies to your **own** request (no self-approval).
2. `team` scope is checked against the **target's** `manager_id`, not the actor's role name.
3. An employee can edit only a whitelist of their own fields (phone, emergency contact, avatar). Role, manager, office, status and leave balances are `employee:manage` / `policy:manage` only.
4. The last role holding `role:manage` cannot lose it (no admin lockout).
5. Every approve / reject / role change / balance adjustment writes an **audit log** row.

```ts
// apps/api/src/authz.ts
export async function can(
  actor: Actor,
  perm: Permission,
  target?: { employeeId: string; managerId: string | null }
) {
  const scope = actor.grants.get(perm)
  if (!scope) return false
  if (!target || scope === "all") return true
  if (scope === "team") return target.managerId === actor.employeeId
  return target.employeeId === actor.employeeId // own
}

export const requirePermission = (perm: Permission) =>
  createMiddleware<Env>(async (c, next) => {
    if (!c.get("actor").grants.has(perm))
      return c.json({ error: "forbidden" }, 403)
    await next()
  })
```

---

## 5. Rules That Must Run on the Server

These were client-side or missing in the first draft. They belong in the API, never in the app.

| Rule                   | How                                                                                                                                                                            |
| :--------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Punch time**         | Always the server's clock. The app never sends a timestamp.                                                                                                                    |
| **Geofence**           | App sends `lat`, `lng`, `accuracy`, `mocked`. API rejects `mocked`, rejects `accuracy > 100m`, computes haversine distance to the employee's office and rejects if `> radius`. |
| **Work date (IST)**    | Store timestamps in UTC. Derive the work date in the company timezone (`Asia/Kolkata`), never with the DB's `CURRENT_DATE` (UTC).                                              |
| **Leave day count**    | Computed by the API from date range + half-day sessions, skipping week-offs and holidays. The app's "1.5 days" preview calls the same function.                                |
| **Balance**            | Checked on apply, debited on approve, credited back on cancel — inside one transaction with the request row locked.                                                            |
| **Approve once**       | Approve/reject only from `pending`; a second approve is a no-op, not a second debit.                                                                                           |
| **Anonymous feedback** | Stored without any user id. Rate limiting is kept in a separate counter that is not linked to the message.                                                                     |

```ts
// Work date in company timezone
const workDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: settings.timezone,
}).format(new Date()) // "2026-10-23"
```

---

## 6. Hosting & Cost

| Piece         | Option                                                                                                  | Cost (≈, check current pricing)          |
| :------------ | :------------------------------------------------------------------------------------------------------ | :--------------------------------------- |
| API           | Cloudflare Workers (Hono runs natively) or Railway / Fly                                                | Workers free tier; Railway/Fly ~$5/month |
| Postgres      | **Neon** free tier (scales to zero, wakes on request)                                                   | ₹0 to start                              |
| Admin web     | Cloudflare Pages                                                                                        | ₹0 (commercial use allowed)              |
| OTP email     | Resend (or any SMTP)                                                                                    | Free tier is enough for a small team     |
| Mobile builds | Expo EAS free tier                                                                                      | ₹0                                       |
| Stores        | Apple Developer $99/year (needed even for TestFlight); Google Play $25 once (or share the APK directly) |                                          |

Watch-outs

- **Vercel Hobby is non-commercial only.** An internal tool for a company is commercial use.
- **Supabase free projects pause after a week of inactivity.** Not a fit if Supabase were used only as a Postgres host.

**Realistic timeline:** 8–10 weeks for 1–2 developers to an internal beta.

---

## 7. How Features Add Schema

There is no upfront full schema. Each feature PR adds its own tables:

1. Add `packages/db/schema/<feature>.ts` (Drizzle tables + `pgEnum`s).
2. Add the matching Zod shapes and enums in `packages/contract/<feature>.ts`.
3. `drizzle-kit generate` → commit the SQL migration with the feature.
4. Add the API routes with `requirePermission` + `can()` checks, and add any new permission to the catalog.

Lessons from the first draft that every feature schema should follow:

- **Leave balance = ledger, not columns.** A `leave_ledger` (grant, accrual, debit, credit, adjustment) per employee/type/year; balance is the sum. Adding a leave type is a row, not a migration.
- **Punches are rows, not one row per day.** Multiple in/out per day (breaks), plus a per-day summary computed by the API.
- **Late is a flag, not a status.** A day can be both half-day and late.
- **Half-day as sessions.** A leave runs from `(from_date, first|second)` to `(to_date, first|second)` — covers full day, first half, second half and "2.5 days".
- **Policies are data.** Grace time, half-day hours, week-offs and timezone live in a settings table edited from the admin panel, not in code.
- **Requests have their own table and status** (leave, regularization), with `reviewer_id`, `review_note`, `decided_at`.

---

## 8. Mobile App Versioning

Old app builds keep running on phones. The API exposes `GET /api/app-config` → `{ minVersion }`; the app shows a blocking "Update required" screen below it. Breaking API changes bump `minVersion`.

---

## 9. Dependency Management & Bun Catalogs

All shared dependencies across workspaces are centralized in the root `package.json` using **Bun workspace catalogs**.

- **Default Catalog (`workspaces.catalog`)**: Contains shared dependencies used across web, api, storybook, and core packages (`react`, `react-dom`, `@types/*`, `typescript`, `zod`, `vitest`, `eslint`, `tailwindcss`, `storybook`, `playwright`, etc.). Workspaces reference these with `"dependency": "catalog:"`.
- **Native Catalog (`workspaces.catalogs.native`)**: Contains Expo SDK 58-pinned and React Native dependencies (`react-native`, `react-native-svg`, `nativewind`, and mobile `tailwindcss: 3.4.17` required by NativeWind v4, along with Expo-pinned `typescript`). Workspaces reference these with `"dependency": "catalog:native"`.
- **Peer Dependencies**: Package peer dependencies (e.g. `react >=18`, `zod`, `react-native-svg >= 12.0.0`) remain as semver ranges, not catalog references.
- **Internal Packages**: Internal packages (`@krew/*`) stay as `*` / `workspace:*`.

### Adding or Upgrading a Dependency

1. **Shared means catalog**: If a dependency is used in **2 or more** workspaces, define its version once in `workspaces.catalog` (or `workspaces.catalogs.native`) in the root `package.json`. In the workspace `package.json` files, reference it with `"catalog:"` (or `"catalog:native"`).
2. **Upgrading Expo packages**: Expo tools like `expo install --check` / `--fix` inspect versions against Expo SDK compatibility. Do not hardcode upgraded versions into `apps/mobile/package.json`; update the pinned version in `workspaces.catalogs.native` in the root `package.json` instead, and run `bun install`.
3. **Automated Enforcement**: `bun run check:deps` runs in CI and on pre-commit via `lint-staged`. It verifies that every dependency used by 2+ workspaces is declared via `catalog:` / `catalog:<name>` and that every catalog reference points to an existing entry in the root catalog.

# Access control

**Status: built.** Items 1, 2, 3 and 4 of the [map](#the-map) (the roles, the engine, the API, the client and the roles page) are built. This page is the design and the map of the work. The work is tracked in #143, and each work item in the map is a sub-issue of it.

---

## Decisions

| Question                            | Decision                                                                                                                                                                            |
| :---------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Where do roles live?                | **Rows in the DB**: `role` + `role_policy`. An admin edits a role's rules from the roles page. The `user.role` enum is replaced by `user.role_id`.                                  |
| Row scope (`own` / `team` / `all`)? | **The shape now, only `all` used.** `role_policy.scopes` and the predicate vocabulary exist from day one. `own` and `team` arrive with attendance and leave, with no schema change. |
| Who has every permission?           | **`super_admin`, the locked role.** It holds no rules of its own: every check allows it, and its rules cannot be edited.                                                            |
| Where does the UI check live?       | **`@krew/feature-access-control/client`**, which web and mobile both import (both are React). It holds `usePermissions` and `<HasPermission>`.                                      |
| How is the work tracked?            | **This page is the map.** Each work item becomes its own issue.                                                                                                                     |

---

## The vocabulary

A **resource** is a user-facing aggregate, never a table. Children (a department's members, a leave request's comments) inherit the rules of the resource they hang off.

An **action** is something you do to a resource. Each resource has its own closed list, so `departments.claim` does not compile.

A **predicate** is a named condition on a row. Each predicate must be expressible three ways:

- a row check
- a Drizzle `where`
- a cell an admin picks on the roles page

| Predicate | The row                          | The SQL                   | Arrives with     |
| :-------- | :------------------------------- | :------------------------ | :--------------- |
| `all`     | anything                         | `TRUE`                    | v1               |
| `own`     | the record belongs to me         | `<owner column> = me`     | attendance/leave |
| `team`    | the record's owner reports to me | `<owner>.manager_id = me` | attendance/leave |

A **rule** is one row of `role_policy`: `(role_id, resource, action, scopes)`. `scopes` is a list of predicates, OR-ed. A missing rule and an empty `scopes` both deny, so the table holds grants only. An action that takes no predicate (`create`, and every action on `roles`) is stored as `["all"]`.

### v1 resources

Only resources that exist in code get a vocabulary entry. A feature adds its own resource in the same PR that builds it.

| Resource       | Actions                                                 | Predicates |
| :------------- | :------------------------------------------------------ | :--------- |
| `departments`  | `view`, `create`, `edit`, `archive`, `transfer_members` | `all`      |
| `designations` | `view`, `create`, `edit`, `archive`                     | `all`      |
| `employees`    | `view`, `create`, `edit`                                | `all`      |
| `roles`        | `view`, `edit`                                          | `all`      |

Planned, added by their own features: `attendance` (`punch`, `view`, `review`), `leave` (`apply`, `view`, `review`), `policies` (leave types, holidays, office, work hours), `feedback` (`view_anonymous`), `audit` (`view`).

### Where it lives

The vocabulary goes in `@krew/contracts-access-control` (`packages/contracts/access-control`): `RESOURCES`, `ACTIONS`, `PREDICATES`, the `Action<R>` / `Predicate<R>` types, `RuleSet`, and the zod schema for a rule on the wire. Web, mobile and the API all import it, so it has no dependency on `@krew/db`.

A `role_policy` row whose resource, action or scope is outside the vocabulary is dropped when the rules are read. A hand-edited `scopes` JSON cannot widen a grant.

---

## Roles

| Role          | `locked` | Seeded rules                                                                                                                      |
| :------------ | :------: | :-------------------------------------------------------------------------------------------------------------------------------- |
| `super_admin` |   yes    | none: every check allows it                                                                                                       |
| `admin`       |    no    | every `departments` action `["all"]`, every `designations` action `["all"]`, `roles.view` `["all"]`, `employees.create` `["all"]` |
| `manager`     |    no    | `departments.view` `["all"]`, `designations.view` `["all"]`                                                                       |
| `employee`    |    no    | `departments.view` `["all"]`, `designations.view` `["all"]`                                                                       |

- **Exactly one locked role.** A partial unique index on `role(locked) WHERE locked` enforces it.
- **Fixed ids.** The four seeded roles have fixed ids (`ROLE_IDS` in `@krew/db`), so code and tests never look a role up by name. A new user defaults to `employee`.
- **Exactly one super admin user.** A partial unique index on `user(role_id) WHERE role_id = '<super_admin id>'` enforces it.
- **The super admin cannot be locked out.** No rule edit reaches it. That makes the old "last role holding `role:manage`" guard unnecessary.
- **Grants only.** No deny rules and no per-user overrides.
- **Never branch on a role name,** in the API or in the UI. `role.locked` is the one role property the UI may read, and only to draw the lock on the roles page.

---

## Data model

```
role         id uuid pk · name varchar(80) unique · locked boolean default false · commonColumns()
role_policy  id uuid pk · role_id → role.id (cascade) · resource varchar(32) · action varchar(32)
             · scopes jsonb (Predicate[]) · commonColumns() · unique(role_id, resource, action)
user         role_id → role.id, not null, default employee
```

### The migrations

No database held data when this landed, so the migration history was reset instead of migrating the old `user.role` enum:

1. `0000_init` creates every table from the schema.
2. `0001_seed_roles` inserts the four roles and the rules in [Roles](#roles). A migration runs once per database, so every database (prod, preview, test, local) gets the same rows.

Every database was flushed (the `public` and `drizzle` schemas) before the reset reached it.

Better Auth's `roleId` additional field is `input: false`, so a user cannot set their own role. `seedSuperAdmin` writes `role_id`.

---

## The engine

`PolicyService.loadActor` (`@krew/feature-access-control/server`) loads one **actor**: `{ userId, role: { id, name } }` with `locked: true`, or with `locked: false` and its `rules`. The auth middleware loads it once per request and sets it on `c.var.actor`. `can`, `where` and `effectiveRules` are plain functions of the actor.

```
can(actor, resource, action, subject?)
  actor.locked                            -> true
  rule = rules[resource][action]; !rule   -> false
  !subject                                -> true      // create, nav, entry to a list
  subject                                 -> matches(view.scopes) AND matches(rule.scopes)

where(actor, resource, action) = OR(rule.scopes.map(p => PREDICATES[p].sql(actor)))   // [] -> FALSE
```

Every record check is ANDed with `view`, so an action can never reach a row the role cannot see.

### Guarding a route

```ts
.post("/", withPolicy("departments", "create"), validate("json", createDepartmentSchema), async (c) => …)
```

`withPolicy(resource, action)` asks `can` with no subject. It answers the entry question only:

- **403** when the role holds no rule: `{ code: "FORBIDDEN", message: "Missing permission: departments.create" }`.
- A check against a row belongs in the service that loaded the row.
- A list is filtered with `where`, never checked row by row. That way a count and its list can't disagree.
- A row outside the role's scope reads as **404, never 403**. The record is not there for that user to know about.

`withPolicy` is the only route guard. Un-archiving a department takes `departments.archive`, the action it reverses.

### Rules that run regardless of grants

These come from the old architecture §4 and apply when their resources land:

1. A `review` action never applies to your **own** request (no self-approval).
2. `team` is checked against the **target's** `manager_id`, not the actor's role name.
3. An employee edits only a whitelist of their own fields (phone, emergency contact, avatar). Role, manager, office, status and leave balances need `employees.edit` or `policies.edit`.
4. Every approve, reject, role change and balance adjustment writes an **audit log** row.

---

## The API

```
GET  /api/me                   { id, name, email, phoneNumber, role, rules }
GET  /api/roles                [{ id, name, locked, memberCount }]           roles.view
GET  /api/roles/:id/policies   { rules }                                     roles.view
PUT  /api/roles/:id/policies   { rules } → { rules }                         roles.edit
```

- `rules` is `RuleSet`: `Record<Resource, Record<Action, Predicate[]>>`. For the locked role, `/me` returns every action as `["all"]`, so the UI needs no special case.
- The `PUT` replaces the role's whole rule set in one transaction:
  - A locked role returns **403**.
  - A resource, action or predicate outside the vocabulary returns **400** `INVALID_INPUT` (via `validate`).
- `/me` needs a session only. Its response schema lives in contracts, which closes the `/me` gap #140 left open.
- `GET /api/app-releases/latest` needs a session only, like `/me`: every signed-in tester gets the newest build, so it has no resource in the rule set.

---

## The client

`@krew/feature-access-control/client` is plain React. It uses no DOM and no React Native primitives, so web and mobile both import it.

```ts
// apps/web/lib/access-control.ts (mobile has the same file with its own fetcher)
export const { usePermissions, HasPermission, meQuery } =
  createAccessControlClient({
    fetchMe: async () => (await apiClient.api.me.$get()).json(),
  })
```

```tsx
<HasPermission resource="departments" action="create" fallback={null}>
  <Button onPress={openCreate}>…</Button>
</HasPermission>

const { hasPermission, isLoading } = usePermissions()
if (hasPermission("departments", "edit")) …
```

- `usePermissions()` returns `{ user, rules, hasPermission, isLoading, error }` from `GET /api/me` through TanStack Query (key `["auth", "me"]`).
- `hasPermission(resource, action)` is true when the rule carries at least one scope. Which rows a scope covers is the server's answer.
- `<HasPermission>` takes:
  - `resource` and `action`, typed so that a resource can only take its own actions.
  - `fallback`: required. Pass `null` to render nothing.
  - `loading`: optional, defaults to `null`.

  Each app passes its own spinner, because the package draws nothing itself.

- The UI checks only questions with no row: create buttons and navigation. Anything about one record comes from the server on that record (a `_can` field on the row, added when a resource needs it).
- The client hides UI. It never protects anything: the API answers 403/404 on its own.

Mobile has no TanStack Query yet, so its work item adds it.

---

## The roles page

`/roles` in the web admin:

- A rail of roles.
- A table per resource: rows are actions, and each cell is a switch (for `["all"]`-only actions) or a multi-select of predicates.
- Edits stay a draft until **Review changes** lists them, and **Apply** sends one `PUT` per changed role.
- The locked role shows its lock and is read-only.
- The page is gated by `roles.view`. Editing is gated by `roles.edit`.

---

## The map

Each row is a sub-issue of #143. A PR that finishes one ticks its checks here.

| #   | Work item                                                                     | Depends on | Issue |
| :-- | :---------------------------------------------------------------------------- | :--------- | :---- |
| 1   | Vocabulary, schema, migration and seed                                        | #138       | #144  |
| 2   | Engine, `withPolicy`, `/me` rules, roles API                                  | 1, #140    | #145  |
| 3   | Shared client: `usePermissions`, `<HasPermission>`, wired into web and mobile | 2          | #146  |
| 4   | Roles page (web)                                                              | 2, 3       | #147  |

### 1 — Vocabulary, schema, migration and seed

- [x] `@krew/contracts-access-control` exports `RESOURCES`, `ACTIONS`, `PREDICATES`, `Action<R>`, `Predicate<R>`, `RuleSet` and the rule zod schema, with no `@krew/db` import.
- [x] `role` and `role_policy` exist as in [Data model](#data-model), with `unique(role_id, resource, action)` and the one-locked-role index.
- [x] `user.role_id` replaces `user.role`. The enum is dropped, and `git grep -n "ROLES"` finds no reader of the old enum.
- [x] ~~Every existing user keeps the same role by name after the migration.~~ Replaced by the [migration reset](#the-migrations): no user existed. A test asserts a new user defaults to `employee`.
- [x] A second `super_admin` user, and a second locked role, both fail on insert. Each has a test.
- [x] `0001_seed_roles` writes the rules in [Roles](#roles), and a test asserts every role's rows. A migration runs once per database, which replaces "the seed runs twice".
- [x] The PR carries `one-way-door` and `needs-code-owner`.

### 2 — Engine, `withPolicy`, `/me` rules, roles API

- [x] `can` and `where` behave as in [The engine](#the-engine), with unit tests for: locked role, missing rule, empty scopes, unknown vocabulary rows dropped, and subject ANDed with `view`.
- [x] `c.var.actor` replaces `c.var.userRole`. `requireAdmin` is deleted, and `git grep -n "requireAdmin\|userRole"` finds no code.
- [x] Every department route carries `withPolicy`: list/get/members → `view`, `POST /` → `create`, `PATCH` → `edit`, archive and unarchive → `archive`, transfer → `transfer_members`.
- [x] A route matrix test runs each seeded role against every department route and asserts 2xx or 403. `super_admin` passes every route with **zero** `role_policy` rows.
- [x] A 403 body is `{ code: "FORBIDDEN", message: "Missing permission: <resource>.<action>" }`.
- [x] `GET /api/me` returns `role` and `rules` under a strict response schema in contracts. For `super_admin`, `rules` lists every action as `["all"]`.
- [x] Roles API:
  - `PUT /api/roles/:id/policies` on the locked role returns 403 `ROLE_LOCKED`, and an unknown role returns 404 `ROLE_NOT_FOUND`.
  - An unknown resource, action or predicate returns 400.
  - A valid `PUT` changes the very next request's answer, so no stale cache survives the write.
- [x] No route or service compares a role name. An architectural lint rule bans comparing a value with `"super_admin"`, `"admin"`, `"manager"` or `"employee"` (`===`, `!==`, `switch`/`case`, `[...].includes`) in `src/**` and `server/**`, outside seeds and tests.
- [x] This page's status line and the map are updated.

### 3 — Shared client

- [x] `@krew/feature-access-control/client` exports `createAccessControlClient({ fetchMe })`, which returns `usePermissions`, `HasPermission` and `meQuery`. It imports no `react-dom`, `react-native`, `@krew/ui` or `@krew/ui-native`, and lint enforces it.
- [x] A type test shows `hasPermission("departments", "claim")` and `<HasPermission resource="roles" action="archive">` fail to compile.
- [x] Tests cover:
  - `<HasPermission>` renders `loading` while `/me` is pending, `fallback` without the rule, `children` with it, and `children` for the locked role.
  - `fallback` is a required prop.
- [x] Web: `apps/web/lib/access-control.ts` creates the client from the Hono RPC client, and one real screen uses `<HasPermission>`.
- [x] Mobile: adds `@tanstack/react-query`, creates the client in `apps/mobile/lib/access-control.ts`, and has a test that renders `<HasPermission>`.
- [x] Neither app branches on a role name: the role-name comparison rule from item 2 also covers `apps/web` and `apps/mobile`.

### 4 — Roles page

- [x] `/roles` lists roles from `GET /api/roles` with member counts. The locked role shows a lock and has no editable cell.
- [x] Each resource's actions show as rows, and each cell offers only that resource's predicates.
- [x] Edits stay a draft until **Apply**. **Review changes** lists every changed cell, and Apply sends one `PUT` per changed role.
- [x] The page is behind `<HasPermission resource="roles" action="view">`, and every control is behind `roles.edit`.
- [x] It is built from `@krew/ui` components only. Any new component ships with its test, story and `docs/components.md` section.

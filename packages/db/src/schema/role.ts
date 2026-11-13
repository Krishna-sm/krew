import { sql } from "drizzle-orm"
import {
  boolean,
  jsonb,
  pgTable,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"

export const ROLE_IDS = {
  superAdmin: "00000000-0000-4000-8000-000000000001",
  admin: "00000000-0000-4000-8000-000000000002",
  manager: "00000000-0000-4000-8000-000000000003",
  employee: "00000000-0000-4000-8000-000000000004",
} as const

export const role = pgTable(
  "role",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 80 }).notNull().unique(),
    locked: boolean().notNull().default(false),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("role_single_locked")
      .on(table.locked)
      .where(sql`${table.locked}`),
  ]
)

export const rolePolicy = pgTable(
  "role_policy",
  {
    id: uuid().primaryKey().defaultRandom(),
    roleId: uuid("role_id")
      .notNull()
      .references(() => role.id, { onDelete: "cascade" }),
    resource: varchar({ length: 32 }).notNull(),
    action: varchar({ length: 32 }).notNull(),
    scopes: jsonb().notNull(),
    ...commonColumns(),
  },
  (table) => [
    unique("role_policy_role_resource_action_unique").on(
      table.roleId,
      table.resource,
      table.action
    ),
  ]
)

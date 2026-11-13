import { sql } from "drizzle-orm"
import {
  type AnyPgColumn,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { user } from "./user"

export const department = pgTable(
  "department",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    code: varchar({ length: 20 }).notNull(),
    slug: varchar({ length: 120 }).notNull(),
    description: text(),
    leadId: uuid("lead_id").references((): AnyPgColumn => user.id, {
      onDelete: "set null",
    }),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("department_name_idx").on(sql`lower(${table.name})`),
    uniqueIndex("department_code_idx").on(sql`lower(${table.code})`),
    uniqueIndex("department_slug_idx").on(sql`lower(${table.slug})`),
  ]
)

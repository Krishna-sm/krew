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
    uniqueIndex("department_name_active_idx")
      .on(sql`lower(${table.name})`)
      .where(sql`${table.archivedAt} is null`),
    uniqueIndex("department_code_active_idx")
      .on(sql`lower(${table.code})`)
      .where(sql`${table.archivedAt} is null`),
    uniqueIndex("department_slug_active_idx")
      .on(sql`lower(${table.slug})`)
      .where(sql`${table.archivedAt} is null`),
  ]
)

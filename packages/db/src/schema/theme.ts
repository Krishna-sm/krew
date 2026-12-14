import { sql } from "drizzle-orm"
import {
  check,
  index,
  integer,
  pgTable,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { user } from "./user"

export const userCustomTheme = pgTable(
  "user_custom_theme",
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: varchar({ length: 48 }).notNull(),
    r: integer().notNull(),
    g: integer().notNull(),
    b: integer().notNull(),
    tone: varchar({ length: 24 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("user_custom_theme_user_idx").on(table.userId),
    uniqueIndex("user_custom_theme_user_name_idx").on(
      table.userId,
      sql`lower(${table.name})`
    ),
    check(
      "user_custom_theme_r_range",
      sql`${table.r} >= 0 AND ${table.r} <= 255`
    ),
    check(
      "user_custom_theme_g_range",
      sql`${table.g} >= 0 AND ${table.g} <= 255`
    ),
    check(
      "user_custom_theme_b_range",
      sql`${table.b} >= 0 AND ${table.b} <= 255`
    ),
  ]
)

export const userThemePreference = pgTable("user_theme_preference", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  mode: varchar({ length: 16 }).notNull().default("system"),
  themeId: varchar("theme_id", { length: 48 }).notNull().default("krew-green"),
  activeCustomThemeId: uuid("active_custom_theme_id").references(
    () => userCustomTheme.id,
    { onDelete: "set null" }
  ),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

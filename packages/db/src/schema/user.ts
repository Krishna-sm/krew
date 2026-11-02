import { sql } from "drizzle-orm"
import {
  type AnyPgColumn,
  boolean,
  pgEnum,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"
import { commonColumns } from "../utils/common"
import { department } from "./department"

export const ROLES = ["super_admin", "admin", "manager", "employee"] as const

export const Role = pgEnum("role", ROLES)

export const user = pgTable(
  "user",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    email: varchar({ length: 255 }).notNull().unique(),
    emailVerified: boolean().notNull().default(false),
    image: text(),
    phoneNumber: varchar({ length: 20 }).notNull().unique(),
    phoneNumberVerified: boolean().notNull().default(false),
    role: Role().notNull().default("employee"),
    departmentId: uuid("department_id").references(
      (): AnyPgColumn => department.id,
      {
        onDelete: "set null",
      }
    ),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("user_single_super_admin")
      .on(table.role)
      .where(sql`${table.role} = 'super_admin'`),
  ]
)

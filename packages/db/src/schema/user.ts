import { sql } from "drizzle-orm"
import {
  type AnyPgColumn,
  boolean,
  check,
  index,
  pgTable,
  text,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { department } from "./department"
import { designation } from "./designation"
import { role, ROLE_IDS } from "./role"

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
    roleId: uuid("role_id")
      .notNull()
      .default(ROLE_IDS.employee)
      .references(() => role.id),
    departmentId: uuid("department_id").references(
      (): AnyPgColumn => department.id,
      {
        onDelete: "set null",
      }
    ),
    designationId: uuid("designation_id").references(
      (): AnyPgColumn => designation.id,
      {
        onDelete: "set null",
      }
    ),
    managerId: uuid("manager_id").references((): AnyPgColumn => user.id, {
      onDelete: "set null",
    }),
    ...commonColumns(),
  },
  (table) => [
    uniqueIndex("user_single_super_admin")
      .on(table.roleId)
      .where(sql`${table.roleId} = ${sql.raw(`'${ROLE_IDS.superAdmin}'`)}`),
    index("user_manager_id_idx").on(table.managerId),
    check("user_no_self_manager", sql`${table.managerId} <> ${table.id}`),
  ]
)

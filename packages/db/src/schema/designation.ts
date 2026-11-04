import { sql } from "drizzle-orm"
import { pgTable, text, uniqueIndex, uuid, varchar } from "drizzle-orm/pg-core"
import { commonColumns } from "../utils/common"

export const DESIGNATION_IDS = {
  intern: "00000000-0000-4000-9000-000000000001",
  associate: "00000000-0000-4000-9000-000000000002",
  engineer: "00000000-0000-4000-9000-000000000003",
  seniorEngineer: "00000000-0000-4000-9000-000000000004",
  lead: "00000000-0000-4000-9000-000000000005",
  manager: "00000000-0000-4000-9000-000000000006",
  head: "00000000-0000-4000-9000-000000000007",
} as const

export const designation = pgTable(
  "designation",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 100 }).notNull(),
    description: text(),
    ...commonColumns(),
  },
  (table) => [uniqueIndex("designation_name_idx").on(sql`lower(${table.name})`)]
)

import { text, timestamp } from "drizzle-orm/pg-core"

export const commonColumns = () => ({
  createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
  archivedAt: timestamp({ withTimezone: true }),
  remark: text(),
})

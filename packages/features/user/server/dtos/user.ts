import type { PublicManagerSummary } from "@krew/contracts-access-control"
import type { user } from "@krew/db/schema"

export type UserRow = typeof user.$inferSelect

export type EmployeeRecord = UserRow & {
  directReportCount: number
  isActiveManager: boolean
  isRootAccount: boolean
}

/** What `/me` shows: who the user is, how to reach them, and their reporting manager's public contact summary. */
export type UserProfile = Pick<
  UserRow,
  "id" | "name" | "email" | "phoneNumber" | "designationId"
> & {
  manager: PublicManagerSummary | null
}

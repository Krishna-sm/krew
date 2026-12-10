import type { user } from "@krew/db/schema"

export type UserRow = typeof user.$inferSelect

export type EmployeeRecord = UserRow & {
  directReportCount: number
  isActiveManager: boolean
  isRootAccount: boolean
}

/** What `/me` shows: who the user is and how to reach them, nothing else. */
export type UserProfile = Pick<
  UserRow,
  "id" | "name" | "email" | "phoneNumber" | "designationId"
>

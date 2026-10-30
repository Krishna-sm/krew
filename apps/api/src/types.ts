import type { ROLES } from "@krew/db/schema"
import type { RequestIdVariables } from "hono/request-id"

export type SessionContext = {
  userId: string
  userRole: (typeof ROLES)[number]
}

export type PublicEnv = {
  Variables: RequestIdVariables & Partial<SessionContext>
}

export type UserEnv = {
  Variables: RequestIdVariables & SessionContext
}

import type { Actor } from "@krew/feature-access-control/server"
import type { RequestIdVariables } from "hono/request-id"

export type SessionContext = {
  actor: Actor
}

export type PublicEnv = {
  Variables: RequestIdVariables & Partial<SessionContext>
}

export type UserEnv = {
  Variables: RequestIdVariables & SessionContext
}

import type { Auth } from "@krew/feature-auth/server"
import { AuthenticationError } from "@krew/infra/errors"
import { addTraceAttribute } from "@krew/infra/o11y"
import type { MiddlewareHandler } from "hono"
import type { UserEnv } from "../types"

export const createAuthMiddleware =
  (auth: Auth): MiddlewareHandler<UserEnv> =>
  async (c, next) => {
    const sessionData = await auth.api.getSession({
      headers: c.req.raw.headers,
    })
    if (!sessionData) {
      throw new AuthenticationError("UNAUTHORIZED", "Valid session required")
    }

    const { user } = sessionData
    c.set("userId", user.id)
    c.set("userRole", user.role ?? "employee")
    addTraceAttribute("user.id", user.id)

    await next()
  }

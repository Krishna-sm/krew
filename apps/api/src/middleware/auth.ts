import type { Auth } from "@krew/feature-auth/server"
import { AuthenticationError } from "@krew/infra/errors"
import { addTraceAttribute } from "@krew/infra/o11y"
import type { MiddlewareHandler } from "hono"

import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createAuthMiddleware =
  (auth: Auth, policy: Services["policy"]): MiddlewareHandler<UserEnv> =>
  async (c, next) => {
    const sessionData = await auth.api.getSession({
      headers: c.req.raw.headers,
    })
    if (!sessionData) {
      throw new AuthenticationError("UNAUTHORIZED", "Valid session required")
    }

    const { user } = sessionData
    addTraceAttribute("user.id", user.id)
    c.set("actor", await policy.loadActor(user.id))

    await next()
  }

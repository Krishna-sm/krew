import { effectiveRules } from "@krew/feature-access-control/server"
import { Hono } from "hono"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createMeRoutes = (services: Services) =>
  new Hono<UserEnv>().get("/", async (c) => {
    const { actor } = c.var
    const profile = await services.users.getProfile(actor.userId)
    return c.json({
      ...profile,
      role: { ...actor.role, locked: actor.locked },
      rules: effectiveRules(actor),
    })
  })

import { Hono } from "hono"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createMeRoutes = (services: Services) =>
  new Hono<UserEnv>().get("/", async (c) => {
    const profile = await services.users.getProfile(c.var.userId)
    return c.json(profile)
  })

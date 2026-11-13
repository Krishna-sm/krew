import { latestReleaseQuerySchema } from "@krew/contracts-app-release"
import { Hono } from "hono"

import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createAppReleaseRoutes = (services: Services) =>
  new Hono<UserEnv>().get(
    "/latest",
    validate("query", latestReleaseQuerySchema),
    async (c) => {
      const release = await services.appReleases.latestRelease(
        c.req.valid("query").platform
      )
      c.header("cache-control", "private, max-age=300")
      return c.json({ release })
    }
  )

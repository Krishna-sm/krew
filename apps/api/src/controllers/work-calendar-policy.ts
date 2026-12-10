import { updateWorkCalendarPolicySchema } from "@krew/contracts-holiday"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createWorkCalendarPolicyRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get("/", withPolicy("holidays", "view"), async (c) =>
      c.json(await services.holidays.getWorkCalendarPolicy())
    )
    .put(
      "/",
      withPolicy("holidays", "edit"),
      validate("json", updateWorkCalendarPolicySchema),
      async (c) =>
        c.json(
          await services.holidays.updateWorkCalendarPolicy(c.req.valid("json"))
        )
    )

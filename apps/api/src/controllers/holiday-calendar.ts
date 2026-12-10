import {
  cloneHolidaysParamSchema,
  createHolidayCalendarSchema,
  holidayCalendarIdParamSchema,
  listHolidayCalendarsQuerySchema,
  listHolidaysQuerySchema,
} from "@krew/contracts-holiday"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createHolidayCalendarRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get(
      "/",
      withPolicy("holidays", "view"),
      validate("query", listHolidayCalendarsQuerySchema),
      async (c) =>
        c.json(await services.holidays.listCalendars(c.req.valid("query")))
    )
    .post(
      "/",
      withPolicy("holidays", "create"),
      validate("json", createHolidayCalendarSchema),
      async (c) =>
        c.json(await services.holidays.createCalendar(c.req.valid("json")), 201)
    )
    .get(
      "/:id/holidays",
      withPolicy("holidays", "view"),
      validate("param", holidayCalendarIdParamSchema),
      validate("query", listHolidaysQuerySchema),
      async (c) =>
        c.json(
          await services.holidays.listHolidaysByCalendar(
            c.req.valid("param").id,
            c.var.actor.userId,
            c.req.valid("query")
          )
        )
    )
    .post(
      "/:id/clone-from/:sourceYear",
      withPolicy("holidays", "create"),
      validate("param", cloneHolidaysParamSchema),
      async (c) => {
        const { id, sourceYear } = c.req.valid("param")
        return c.json(
          await services.holidays.cloneHolidaysFromYear(id, sourceYear)
        )
      }
    )

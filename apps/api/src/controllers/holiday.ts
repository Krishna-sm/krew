import {
  createHolidaySchema,
  holidayIdParamSchema,
  listHolidayCalendarsQuerySchema,
  restrictedHolidayParamSchema,
  selectRestrictedHolidaySchema,
  upcomingHolidaysQuerySchema,
  updateHolidaySchema,
} from "@krew/contracts-holiday"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createHolidayRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get(
      "/upcoming",
      withPolicy("holidays", "view"),
      validate("query", upcomingHolidaysQuerySchema),
      async (c) =>
        c.json(
          await services.holidays.getUpcomingHolidays(
            c.var.actor.userId,
            c.req.valid("query").limit
          )
        )
    )
    .get(
      "/restricted-pool",
      withPolicy("holidays", "view"),
      validate("query", listHolidayCalendarsQuerySchema),
      async (c) =>
        c.json(
          await services.holidays.getRestrictedHolidayPool(
            c.var.actor.userId,
            c.req.valid("query").year
          )
        )
    )
    .post(
      "/restricted-selection",
      withPolicy("holidays", "view"),
      validate("json", selectRestrictedHolidaySchema),
      async (c) =>
        c.json(
          await services.holidays.selectRestrictedHoliday(
            c.var.actor.userId,
            c.req.valid("json").holidayId
          )
        )
    )
    .delete(
      "/restricted-selection/:holidayId",
      withPolicy("holidays", "view"),
      validate("param", restrictedHolidayParamSchema),
      async (c) =>
        c.json(
          await services.holidays.deselectRestrictedHoliday(
            c.var.actor.userId,
            c.req.valid("param").holidayId
          )
        )
    )
    .post(
      "/",
      withPolicy("holidays", "create"),
      validate("json", createHolidaySchema),
      async (c) =>
        c.json(
          await services.holidays.createHoliday(
            c.req.valid("json"),
            c.var.actor.userId
          ),
          201
        )
    )
    .patch(
      "/:id",
      withPolicy("holidays", "edit"),
      validate("param", holidayIdParamSchema),
      validate("json", updateHolidaySchema),
      async (c) =>
        c.json(
          await services.holidays.updateHoliday(
            c.req.valid("param").id,
            c.req.valid("json"),
            c.var.actor.userId
          )
        )
    )
    .delete(
      "/:id",
      withPolicy("holidays", "delete"),
      validate("param", holidayIdParamSchema),
      async (c) =>
        c.json(await services.holidays.deleteHoliday(c.req.valid("param").id))
    )

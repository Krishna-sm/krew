import {
  bulkScheduleUpdateInputSchema,
  calendarMonthQuerySchema,
  dayOverrideInputSchema,
  deleteDayOverrideParamSchema,
  employeeIdParamSchema,
  weeklyScheduleInputSchema,
} from "@krew/contracts-shift"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createShiftRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .post(
      "/bulk-schedule-update",
      withPolicy("employees", "edit"),
      validate("json", bulkScheduleUpdateInputSchema),
      async (c) => {
        const body = c.req.valid("json")
        return c.json(await services.shifts.bulkUpdateSchedules(body), 200)
      }
    )
    .get(
      "/:id/schedule",
      withPolicy("employees", "view"),
      validate("param", employeeIdParamSchema),
      async (c) => {
        const { id } = c.req.valid("param")
        return c.json(await services.shifts.getWeeklySchedule(id), 200)
      }
    )
    .put(
      "/:id/schedule",
      withPolicy("employees", "edit"),
      validate("param", employeeIdParamSchema),
      validate("json", weeklyScheduleInputSchema),
      async (c) => {
        const { id } = c.req.valid("param")
        const body = c.req.valid("json")
        return c.json(await services.shifts.updateWeeklySchedule(id, body), 200)
      }
    )
    .get(
      "/:id/calendar",
      withPolicy("employees", "view"),
      validate("param", employeeIdParamSchema),
      validate("query", calendarMonthQuerySchema),
      async (c) => {
        const { id } = c.req.valid("param")
        const { month } = c.req.valid("query")
        return c.json(await services.shifts.getEmployeeCalendar(id, month), 200)
      }
    )
    .post(
      "/:id/calendar-overrides",
      withPolicy("employees", "edit"),
      validate("param", employeeIdParamSchema),
      validate("json", dayOverrideInputSchema),
      async (c) => {
        const { id } = c.req.valid("param")
        const body = c.req.valid("json")
        const { actor } = c.var
        return c.json(
          await services.shifts.setDayOverride(id, actor.userId, body),
          201
        )
      }
    )
    .delete(
      "/:id/calendar-overrides/:date",
      withPolicy("employees", "edit"),
      validate("param", deleteDayOverrideParamSchema),
      async (c) => {
        const { id, date } = c.req.valid("param")
        await services.shifts.deleteDayOverride(id, date)
        return c.json({ success: true as const }, 200)
      }
    )

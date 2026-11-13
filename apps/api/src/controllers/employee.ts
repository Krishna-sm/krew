import {
  archiveEmployeeSchema,
  checkEmployeeAvailabilityQuerySchema,
  createEmployeeSchema,
  employeeIdParamSchema,
  getEmployeesQuerySchema,
  updateEmployeeSchema,
} from "@krew/contracts-employee"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"
import { createShiftRoutes } from "./shift"

export const createEmployeeRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .route("/", createShiftRoutes(services))
    .get(
      "/",
      withPolicy("employees", "view"),
      validate("query", getEmployeesQuerySchema),
      async (c) => {
        const query = c.req.valid("query")
        return c.json(await services.users.getEmployees(query), 200)
      }
    )
    .post(
      "/",
      withPolicy("employees", "create"),
      validate("json", createEmployeeSchema),
      async (c) =>
        c.json(await services.users.createEmployee(c.req.valid("json")), 201)
    )
    .get(
      "/check-availability",
      withPolicy("employees", "view"),
      validate("query", checkEmployeeAvailabilityQuerySchema),
      async (c) => {
        const query = c.req.valid("query")
        return c.json(await services.users.checkAvailability(query), 200)
      }
    )
    .get("/:id", withPolicy("employees", "view"), async (c) => {
      const id = c.req.param("id")
      return c.json(await services.users.getEmployeeById(id), 200)
    })
    .patch(
      "/:id",
      withPolicy("employees", "edit"),
      validate("json", updateEmployeeSchema),
      async (c) => {
        const id = c.req.param("id")
        return c.json(
          await services.users.updateEmployee(id, c.req.valid("json")),
          200
        )
      }
    )
    .post(
      "/:id/archive",
      withPolicy("employees", "archive"),
      validate("param", employeeIdParamSchema),
      validate("json", archiveEmployeeSchema),
      async (c) => {
        const id = c.req.valid("param").id
        const { actor } = c.var
        await services.users.archiveEmployee(
          id,
          actor.userId,
          c.req.valid("json")
        )
        return c.json({ success: true as const }, 200)
      }
    )
    .post(
      "/:id/unarchive",
      withPolicy("employees", "archive"),
      validate("param", employeeIdParamSchema),
      async (c) => {
        const id = c.req.valid("param").id
        await services.users.unarchiveEmployee(id)
        return c.json({ success: true as const }, 200)
      }
    )
    .delete(
      "/:id",
      withPolicy("employees", "delete"),
      validate("param", employeeIdParamSchema),
      async (c) => {
        const id = c.req.valid("param").id
        const { actor } = c.var
        return c.json(
          await services.users.deleteEmployee(id, actor.userId),
          200
        )
      }
    )

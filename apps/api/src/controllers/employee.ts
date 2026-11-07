import { createEmployeeSchema } from "@krew/contracts-employee"
import { Hono } from "hono"
import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createEmployeeRoutes = (services: Services) =>
  new Hono<UserEnv>().post(
    "/",
    withPolicy("employees", "create"),
    validate("json", createEmployeeSchema),
    async (c) =>
      c.json(await services.users.createEmployee(c.req.valid("json")), 201)
  )

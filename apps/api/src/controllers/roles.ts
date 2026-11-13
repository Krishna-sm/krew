import {
  createRoleSchema,
  roleIdParamSchema,
  rolePoliciesSchema,
  updateRoleSchema,
} from "@krew/contracts-access-control"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createRoleRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get("/", withPolicy("roles", "view"), async (c) =>
      c.json(await services.roles.listRoles())
    )
    .post(
      "/",
      withPolicy("roles", "edit"),
      validate("json", createRoleSchema),
      async (c) => {
        const created = await services.roles.createRole(c.req.valid("json"))
        return c.json(created, 201)
      }
    )
    .get(
      "/:id/policies",
      withPolicy("roles", "view"),
      validate("param", roleIdParamSchema),
      async (c) =>
        c.json({
          rules: await services.roles.getRules(c.req.valid("param").id),
        })
    )
    .put(
      "/:id/policies",
      withPolicy("roles", "edit"),
      validate("param", roleIdParamSchema),
      validate("json", rolePoliciesSchema),
      async (c) =>
        c.json({
          rules: await services.roles.replaceRules(
            c.req.valid("param").id,
            c.req.valid("json").rules
          ),
        })
    )
    .patch(
      "/:id",
      withPolicy("roles", "edit"),
      validate("param", roleIdParamSchema),
      validate("json", updateRoleSchema),
      async (c) =>
        c.json(
          await services.roles.editRole(
            c.req.valid("param").id,
            c.req.valid("json")
          )
        )
    )
    .delete(
      "/:id",
      withPolicy("roles", "delete"),
      validate("param", roleIdParamSchema),
      async (c) => {
        const roleId = c.req.valid("param").id
        await services.roles.deleteRole(roleId)
        return c.json({ success: true as const, roleId })
      }
    )

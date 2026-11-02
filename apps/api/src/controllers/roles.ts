import {
  roleIdParamSchema,
  rolePoliciesSchema,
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

import {
  createCustomThemeSchema,
  customThemeIdParamSchema,
  updateCustomThemeSchema,
  updateThemePreferenceSchema,
} from "@krew/contracts-theme"
import { effectiveRules } from "@krew/feature-access-control/server"
import { Hono } from "hono"

import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createMeRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get("/", async (c) => {
      const { actor } = c.var
      const profile = await services.users.getProfile(actor.userId)
      return c.json({
        ...profile,
        role: actor.role.name,
        rules: effectiveRules(actor),
      })
    })
    .get("/theme", async (c) =>
      c.json(await services.themes.getForUser(c.var.actor.userId))
    )
    .put("/theme", validate("json", updateThemePreferenceSchema), async (c) =>
      c.json(
        await services.themes.updatePreferenceForUser(
          c.var.actor.userId,
          c.req.valid("json")
        )
      )
    )
    .post(
      "/custom-themes",
      validate("json", createCustomThemeSchema),
      async (c) =>
        c.json(
          await services.themes.createCustomThemeForUser(
            c.var.actor.userId,
            c.req.valid("json")
          ),
          201
        )
    )
    .patch(
      "/custom-themes/:id",
      validate("param", customThemeIdParamSchema),
      validate("json", updateCustomThemeSchema),
      async (c) =>
        c.json(
          await services.themes.updateCustomThemeForUser(
            c.var.actor.userId,
            c.req.valid("param").id,
            c.req.valid("json")
          )
        )
    )
    .delete(
      "/custom-themes/:id",
      validate("param", customThemeIdParamSchema),
      async (c) =>
        c.json(
          await services.themes.deleteCustomThemeForUser(
            c.var.actor.userId,
            c.req.valid("param").id
          )
        )
    )

import {
  archiveDesignationSchema,
  bulkTransferMembersSchema,
  createDesignationSchema,
  designationIdParamSchema,
  listDesignationsQuerySchema,
  updateDesignationSchema,
} from "@krew/contracts-designation"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createDesignationRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get(
      "/",
      withPolicy("designations", "view"),
      validate("query", listDesignationsQuerySchema),
      async (c) =>
        c.json(
          await services.designations.listDesignations(c.req.valid("query"))
        )
    )
    .post(
      "/",
      withPolicy("designations", "create"),
      validate("json", createDesignationSchema),
      async (c) =>
        c.json(
          await services.designations.createDesignation(c.req.valid("json")),
          201
        )
    )
    .post(
      "/transfer",
      withPolicy("designations", "edit"),
      validate("json", bulkTransferMembersSchema),
      async (c) => {
        const { targetDesignationId, userIds } = c.req.valid("json")
        return c.json(
          await services.designations.transferMembers(
            userIds,
            targetDesignationId
          )
        )
      }
    )
    .get(
      "/:id",
      withPolicy("designations", "view"),
      validate("param", designationIdParamSchema),
      async (c) =>
        c.json(
          await services.designations.getDesignation(c.req.valid("param").id)
        )
    )
    .patch(
      "/:id",
      withPolicy("designations", "edit"),
      validate("param", designationIdParamSchema),
      validate("json", updateDesignationSchema),
      async (c) =>
        c.json(
          await services.designations.updateDesignation(
            c.req.valid("param").id,
            c.req.valid("json")
          )
        )
    )
    .post(
      "/:id/archive",
      withPolicy("designations", "archive"),
      validate("param", designationIdParamSchema),
      validate("json", archiveDesignationSchema),
      async (c) => {
        const result = await services.designations.archiveDesignation(
          c.req.valid("param").id,
          c.req.valid("json")
        )
        return c.json({
          success: true as const,
          reassignedCount: result.reassignedCount,
        })
      }
    )
    .post(
      "/:id/unarchive",
      withPolicy("designations", "archive"),
      validate("param", designationIdParamSchema),
      async (c) => {
        await services.designations.unarchiveDesignation(
          c.req.valid("param").id
        )
        return c.json({ success: true as const })
      }
    )
    .delete(
      "/:id",
      withPolicy("designations", "delete"),
      validate("param", designationIdParamSchema),
      async (c) =>
        c.json(
          await services.designations.deleteDesignation(c.req.valid("param").id)
        )
    )

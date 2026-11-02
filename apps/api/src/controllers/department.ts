import {
  archiveDepartmentSchema,
  bulkTransferMembersSchema,
  createDepartmentSchema,
  departmentIdentifierParamSchema,
  departmentIdParamSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from "@krew/contracts-department"
import { Hono } from "hono"
import { requireAdmin } from "../middleware/auth"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createDepartmentRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get("/", validate("query", listDepartmentsQuerySchema), async (c) =>
      c.json(await services.departments.listDepartments(c.req.valid("query")))
    )
    .post(
      "/",
      requireAdmin,
      validate("json", createDepartmentSchema),
      async (c) =>
        c.json(
          await services.departments.createDepartment(c.req.valid("json")),
          201
        )
    )
    .post(
      "/transfer",
      requireAdmin,
      validate("json", bulkTransferMembersSchema),
      async (c) => {
        const { targetDepartmentId, userIds } = c.req.valid("json")
        return c.json(
          await services.departments.transferMembers(
            targetDepartmentId,
            userIds
          )
        )
      }
    )
    .get(
      "/:identifier",
      validate("param", departmentIdentifierParamSchema),
      async (c) =>
        c.json(
          await services.departments.getDepartment(
            c.req.valid("param").identifier
          )
        )
    )
    .patch(
      "/:id",
      requireAdmin,
      validate("param", departmentIdParamSchema),
      validate("json", updateDepartmentSchema),
      async (c) =>
        c.json(
          await services.departments.updateDepartment(
            c.req.valid("param").id,
            c.req.valid("json")
          )
        )
    )
    .post(
      "/:id/archive",
      requireAdmin,
      validate("param", departmentIdParamSchema),
      validate("json", archiveDepartmentSchema),
      async (c) => {
        await services.departments.archiveDepartment(
          c.req.valid("param").id,
          c.req.valid("json").remark
        )
        return c.json({ success: true as const })
      }
    )
    .post(
      "/:id/unarchive",
      requireAdmin,
      validate("param", departmentIdParamSchema),
      async (c) => {
        await services.departments.unarchiveDepartment(c.req.valid("param").id)
        return c.json({ success: true as const })
      }
    )
    .get(
      "/:identifier/members",
      validate("param", departmentIdentifierParamSchema),
      async (c) =>
        c.json(
          await services.departments.getDepartmentMembers(
            c.req.valid("param").identifier
          )
        )
    )

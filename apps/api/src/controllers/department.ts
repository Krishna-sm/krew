import {
  archiveDepartmentSchema,
  bulkTransferMembersSchema,
  createDepartmentSchema,
  departmentIdParamSchema,
  departmentSlugParamSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from "@krew/contracts-department"
import { Hono } from "hono"

import { withPolicy } from "../middleware/policy"
import { validate } from "../middleware/validate"
import type { Services } from "../services"
import type { UserEnv } from "../types"

export const createDepartmentRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get(
      "/",
      withPolicy("departments", "view"),
      validate("query", listDepartmentsQuerySchema),
      async (c) =>
        c.json(await services.departments.listDepartments(c.req.valid("query")))
    )
    .post(
      "/",
      withPolicy("departments", "create"),
      validate("json", createDepartmentSchema),
      async (c) =>
        c.json(
          await services.departments.createDepartment(c.req.valid("json")),
          201
        )
    )
    .post(
      "/transfer",
      withPolicy("departments", "transfer_members"),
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
      "/slug/:slug",
      withPolicy("departments", "view"),
      validate("param", departmentSlugParamSchema),
      async (c) =>
        c.json(
          await services.departments.getDepartmentBySlug(
            c.req.valid("param").slug
          )
        )
    )
    .get(
      "/:id",
      withPolicy("departments", "view"),
      validate("param", departmentIdParamSchema),
      async (c) =>
        c.json(
          await services.departments.getDepartment(c.req.valid("param").id)
        )
    )
    .patch(
      "/:id",
      withPolicy("departments", "edit"),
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
      withPolicy("departments", "archive"),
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
      withPolicy("departments", "archive"),
      validate("param", departmentIdParamSchema),
      async (c) => {
        await services.departments.unarchiveDepartment(c.req.valid("param").id)
        return c.json({ success: true as const })
      }
    )
    .delete(
      "/:id",
      withPolicy("departments", "delete"),
      validate("param", departmentIdParamSchema),
      async (c) =>
        c.json(
          await services.departments.deleteDepartment(c.req.valid("param").id)
        )
    )
    .get(
      "/:id/members",
      withPolicy("departments", "view"),
      validate("param", departmentIdParamSchema),
      async (c) =>
        c.json(
          await services.departments.getDepartmentMembers(
            c.req.valid("param").id
          )
        )
    )
    .get(
      "/:id/designations",
      withPolicy("designations", "view"),
      validate("param", departmentIdParamSchema),
      async (c) => {
        const dept = await services.departments.getDepartment(
          c.req.valid("param").id
        )
        return c.json(
          await services.designations.listDesignations({
            departmentId: dept.id,
            includeArchived: true,
          })
        )
      }
    )

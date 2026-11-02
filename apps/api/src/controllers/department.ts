import {
  archiveDepartmentSchema,
  bulkTransferMembersSchema,
  createDepartmentSchema,
  listDepartmentsQuerySchema,
  updateDepartmentSchema,
} from "@krew/contracts-department"
import { AuthorizationError, ValidationError } from "@krew/infra/errors"
import { Hono } from "hono"
import type { Services } from "../services"
import type { UserEnv } from "../types"

function requireAdmin(role?: string) {
  if (role !== "admin" && role !== "super_admin") {
    throw new AuthorizationError(
      "FORBIDDEN",
      "Only admins can manage departments"
    )
  }
}

export const createDepartmentRoutes = (services: Services) =>
  new Hono<UserEnv>()
    .get("/", async (c) => {
      const query = c.req.query()
      const parsed = listDepartmentsQuerySchema.safeParse(query)
      if (!parsed.success) {
        throw new ValidationError(
          "INVALID_QUERY_PARAMS",
          "Invalid query parameters",
          {
            issues: parsed.error.issues,
          }
        )
      }

      const departments = await services.departments.listDepartments(
        parsed.data
      )
      return c.json(departments)
    })
    .post("/", async (c) => {
      requireAdmin(c.var.userRole)

      const body = await c.req.json().catch(() => ({}))
      const parsed = createDepartmentSchema.safeParse(body)
      if (!parsed.success) {
        throw new ValidationError(
          "INVALID_DEPARTMENT_INPUT",
          "Validation failed",
          {
            issues: parsed.error.issues,
          }
        )
      }

      const dept = await services.departments.createDepartment(parsed.data)
      return c.json(dept, 201)
    })
    .post("/transfer", async (c) => {
      requireAdmin(c.var.userRole)

      const body = await c.req.json().catch(() => ({}))
      const parsed = bulkTransferMembersSchema.safeParse(body)
      if (!parsed.success) {
        throw new ValidationError(
          "INVALID_TRANSFER_INPUT",
          "Validation failed",
          {
            issues: parsed.error.issues,
          }
        )
      }

      const result = await services.departments.transferMembers(
        parsed.data.targetDepartmentId,
        parsed.data.userIds
      )
      return c.json(result)
    })
    .get("/:identifier", async (c) => {
      const identifier = c.req.param("identifier")
      const dept = await services.departments.getDepartment(identifier)
      return c.json(dept)
    })
    .patch("/:id", async (c) => {
      requireAdmin(c.var.userRole)

      const id = c.req.param("id")
      const body = await c.req.json().catch(() => ({}))
      const parsed = updateDepartmentSchema.safeParse(body)
      if (!parsed.success) {
        throw new ValidationError(
          "INVALID_DEPARTMENT_INPUT",
          "Validation failed",
          {
            issues: parsed.error.issues,
          }
        )
      }

      const dept = await services.departments.updateDepartment(id, parsed.data)
      return c.json(dept)
    })
    .post("/:id/archive", async (c) => {
      requireAdmin(c.var.userRole)

      const id = c.req.param("id")
      const body = await c.req.json().catch(() => ({}))
      const parsed = archiveDepartmentSchema.safeParse(body)
      if (!parsed.success) {
        throw new ValidationError(
          "INVALID_ARCHIVE_INPUT",
          "Archive remark is required",
          { issues: parsed.error.issues }
        )
      }

      await services.departments.archiveDepartment(id, parsed.data.remark)
      return c.json({ success: true })
    })
    .get("/:identifier/members", async (c) => {
      const identifier = c.req.param("identifier")
      const members =
        await services.departments.getDepartmentMembers(identifier)
      return c.json(members)
    })

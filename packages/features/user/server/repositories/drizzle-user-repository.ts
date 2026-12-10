import type { PublicManagerSummary } from "@krew/contracts-access-control"
import type {
  CreateEmployeeOutput,
  EmployeeSummaryResponse,
  GetEmployeesQueryOutput,
  UpdateEmployeeOutput,
} from "@krew/contracts-employee"
import type { Database } from "@krew/db"
import {
  account,
  department,
  designation,
  employeeDayOverride,
  employeeWeeklySchedule,
  role,
  session,
  user,
} from "@krew/db/schema"
import { ConflictError, NotFoundError } from "@krew/infra/errors"
import { buildRowPatch } from "@krew/infra/validation"
import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  ilike,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"

import type { EmployeeRecord, UserProfile } from "../dtos/user"
import type {
  DepartmentCheckRecord,
  DesignationCheckRecord,
  IUserRepository,
  RoleCheckRecord,
} from "./user-repository"

const profileSelect = {
  id: user.id,
  name: user.name,
  email: user.email,
  phoneNumber: user.phoneNumber,
  designationId: user.designationId,
}

const toManagerSummary = (row: {
  id: string
  name: string
  designation: string | null
  department: string | null
  email: string
  phoneNumber: string
}): PublicManagerSummary => ({
  id: row.id,
  name: row.name,
  designation: row.designation ?? null,
  department: row.department ?? null,
  email: row.email,
  phoneNumber: row.phoneNumber,
})

const childUser = alias(user, "child")
const managerUser = alias(user, "manager_user")
const managerDepartment = alias(department, "manager_department")
const managerDesignation = alias(designation, "manager_designation")

const directReportCountExpr = sql<number>`coalesce((SELECT count(*)::int FROM ${user} AS ${childUser} WHERE ${childUser.managerId} = ${user.id} AND ${childUser.archivedAt} IS NULL), 0)`

export class DrizzleUserRepository implements IUserRepository {
  constructor(private readonly db: Database) {}

  private async findRootManagerSummary(): Promise<PublicManagerSummary | null> {
    const [rootRow] = await this.db
      .select({
        id: user.id,
        name: user.name,
        designation: designation.name,
        department: department.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
      })
      .from(user)
      .innerJoin(role, eq(user.roleId, role.id))
      .leftJoin(department, eq(user.departmentId, department.id))
      .leftJoin(designation, eq(user.designationId, designation.id))
      .where(and(eq(role.locked, true), isNull(user.archivedAt)))
      .limit(1)

    return rootRow ? toManagerSummary(rootRow) : null
  }

  async findProfileById(id: string): Promise<UserProfile | null> {
    const [row] = await this.db
      .select({
        ...profileSelect,
        isRootAccount: role.locked,
        managerId: user.managerId,
        managerRowId: managerUser.id,
        managerName: managerUser.name,
        managerDesignation: managerDesignation.name,
        managerDepartment: managerDepartment.name,
        managerEmail: managerUser.email,
        managerPhoneNumber: managerUser.phoneNumber,
      })
      .from(user)
      .innerJoin(role, eq(user.roleId, role.id))
      .leftJoin(
        managerUser,
        and(eq(user.managerId, managerUser.id), isNull(managerUser.archivedAt))
      )
      .leftJoin(
        managerDepartment,
        eq(managerUser.departmentId, managerDepartment.id)
      )
      .leftJoin(
        managerDesignation,
        eq(managerUser.designationId, managerDesignation.id)
      )
      .where(and(eq(user.id, id), isNull(user.archivedAt)))
      .limit(1)

    if (!row) return null

    let manager: PublicManagerSummary | null = null
    if (!row.isRootAccount) {
      if (
        row.managerRowId &&
        row.managerName !== null &&
        row.managerEmail !== null &&
        row.managerPhoneNumber !== null
      ) {
        manager = toManagerSummary({
          id: row.managerRowId,
          name: row.managerName,
          designation: row.managerDesignation,
          department: row.managerDepartment,
          email: row.managerEmail,
          phoneNumber: row.managerPhoneNumber,
        })
      } else if (row.managerId === null) {
        manager = await this.findRootManagerSummary()
      }
    }

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      phoneNumber: row.phoneNumber,
      designationId: row.designationId,
      manager,
    }
  }

  async findDepartmentById(id: string): Promise<DepartmentCheckRecord | null> {
    const [row] = await this.db
      .select({ id: department.id, archivedAt: department.archivedAt })
      .from(department)
      .where(eq(department.id, id))
      .limit(1)
    return row ?? null
  }

  async findDesignationById(
    id: string
  ): Promise<DesignationCheckRecord | null> {
    const [row] = await this.db
      .select({
        id: designation.id,
        name: designation.name,
        archivedAt: designation.archivedAt,
        departmentId: designation.departmentId,
      })
      .from(designation)
      .where(eq(designation.id, id))
      .limit(1)
    return row ?? null
  }

  async findRoleById(id: string): Promise<RoleCheckRecord | null> {
    const [row] = await this.db
      .select({ id: role.id, locked: role.locked })
      .from(role)
      .where(eq(role.id, id))
      .limit(1)
    return row ?? null
  }

  async findEmployeeById(id: string): Promise<EmployeeRecord | null> {
    const [row] = await this.db
      .select({
        ...getTableColumns(user),
        directReportCount: directReportCountExpr,
        isRootAccount: role.locked,
      })
      .from(user)
      .innerJoin(role, eq(user.roleId, role.id))
      .where(eq(user.id, id))
      .limit(1)

    if (!row) return null
    const directReportCount = Number(row.directReportCount ?? 0)
    return {
      ...row,
      directReportCount,
      isActiveManager: directReportCount > 0,
    }
  }

  async findAncestorIds(userId: string): Promise<string[]> {
    const result = await this.db.execute<{ id: string }>(sql`
      WITH RECURSIVE ancestors AS (
        SELECT id, manager_id, ARRAY[id] AS visited
        FROM "user"
        WHERE id = ${userId}::uuid
        UNION ALL
        SELECT parent.id, parent.manager_id, a.visited || parent.id
        FROM "user" AS parent
        INNER JOIN ancestors AS a ON parent.id = a.manager_id
        WHERE a.manager_id IS NOT NULL
          AND NOT (parent.id = ANY(a.visited))
      )
      SELECT id FROM ancestors WHERE id <> ${userId}::uuid
    `)
    return result.map((r) => r.id)
  }

  async createEmployee(input: CreateEmployeeOutput): Promise<EmployeeRecord> {
    try {
      const [row] = await this.db
        .insert(user)
        .values({
          name: input.name,
          email: input.email,
          phoneNumber: input.phoneNumber,
          departmentId: input.departmentId,
          designationId: input.designationId,
          roleId: input.roleId,
          managerId: input.managerId,
          image: input.image ?? null,
        })
        .returning()

      if (!row) {
        throw new Error("Failed to insert employee record")
      }

      const hydrated = await this.findEmployeeById(row.id)
      if (!hydrated) {
        throw new Error("Failed to load created employee record")
      }
      return hydrated
    } catch (err: unknown) {
      const e = err as {
        code?: string
        constraint_name?: string
        detail?: string
        cause?: {
          code?: string
          constraint_name?: string
          detail?: string
        }
      }
      const code = e?.code ?? e?.cause?.code
      const constraint = e?.constraint_name ?? e?.cause?.constraint_name
      const detail = e?.detail ?? e?.cause?.detail ?? ""

      if (code === "23505") {
        if (
          constraint === "user_phoneNumber_unique" ||
          detail.includes("phoneNumber")
        ) {
          throw new ConflictError(
            "EMPLOYEE_PHONE_TAKEN",
            "An employee with this phone number already exists",
            { phoneNumber: input.phoneNumber }
          )
        }

        if (constraint === "user_email_unique" || detail.includes("email")) {
          throw new ConflictError(
            "EMPLOYEE_EMAIL_TAKEN",
            "An employee with this email already exists",
            { email: input.email }
          )
        }
      }
      throw err
    }
  }

  async updateEmployee(
    id: string,
    input: UpdateEmployeeOutput
  ): Promise<EmployeeRecord> {
    const existing = await this.findEmployeeById(id)
    if (!existing) {
      throw new NotFoundError(
        "EMPLOYEE_NOT_FOUND",
        `Employee with id "${id}" was not found`,
        { employeeId: id }
      )
    }

    const updatedValues = {
      ...existing,
      ...(input.name !== undefined && { name: input.name }),
      ...(input.email !== undefined && { email: input.email }),
      ...(input.phoneNumber !== undefined && {
        phoneNumber: input.phoneNumber,
      }),
      ...(input.departmentId !== undefined && {
        departmentId: input.departmentId,
      }),
      ...(input.designationId !== undefined && {
        designationId: input.designationId,
      }),
      ...(input.roleId !== undefined && { roleId: input.roleId }),
      ...(input.managerId !== undefined && { managerId: input.managerId }),
      ...(input.image !== undefined && { image: input.image ?? null }),
      updatedAt: new Date(),
    }

    const patch = buildRowPatch(existing, updatedValues)
    if (Object.keys(patch).length === 0) {
      return existing
    }

    try {
      const [updated] = await this.db
        .update(user)
        .set(patch)
        .where(eq(user.id, id))
        .returning()

      if (!updated) {
        throw new NotFoundError(
          "EMPLOYEE_NOT_FOUND",
          `Employee with id "${id}" was not found`,
          { employeeId: id }
        )
      }

      const hydrated = await this.findEmployeeById(updated.id)
      if (!hydrated) {
        throw new NotFoundError(
          "EMPLOYEE_NOT_FOUND",
          `Employee with id "${id}" was not found`,
          { employeeId: id }
        )
      }
      return hydrated
    } catch (err: unknown) {
      const e = err as {
        code?: string
        constraint_name?: string
        detail?: string
        cause?: {
          code?: string
          constraint_name?: string
          detail?: string
        }
      }
      const code = e?.code ?? e?.cause?.code
      const constraint = e?.constraint_name ?? e?.cause?.constraint_name
      const detail = e?.detail ?? e?.cause?.detail ?? ""

      if (code === "23505") {
        if (
          constraint === "user_phoneNumber_unique" ||
          detail.includes("phoneNumber")
        ) {
          throw new ConflictError(
            "EMPLOYEE_PHONE_TAKEN",
            "An employee with this phone number already exists",
            { phoneNumber: input.phoneNumber }
          )
        }

        if (constraint === "user_email_unique" || detail.includes("email")) {
          throw new ConflictError(
            "EMPLOYEE_EMAIL_TAKEN",
            "An employee with this email already exists",
            { email: input.email }
          )
        }
      }
      throw err
    }
  }

  async checkAvailability(params: {
    email?: string
    phoneNumber?: string
    excludeUserId?: string
  }): Promise<{ emailAvailable: boolean; phoneAvailable: boolean }> {
    let emailAvailable = true
    let phoneAvailable = true

    if (params.email) {
      const conditions = [eq(user.email, params.email.toLowerCase())]
      if (params.excludeUserId) {
        conditions.push(ne(user.id, params.excludeUserId))
      }
      const [existing] = await this.db
        .select({ id: user.id })
        .from(user)
        .where(and(...conditions))
        .limit(1)
      if (existing) {
        emailAvailable = false
      }
    }

    if (params.phoneNumber) {
      const conditions = [eq(user.phoneNumber, params.phoneNumber)]
      if (params.excludeUserId) {
        conditions.push(ne(user.id, params.excludeUserId))
      }
      const [existing] = await this.db
        .select({ id: user.id })
        .from(user)
        .where(and(...conditions))
        .limit(1)
      if (existing) {
        phoneAvailable = false
      }
    }

    return { emailAvailable, phoneAvailable }
  }

  async findEmployees(query: GetEmployeesQueryOutput): Promise<{
    items: EmployeeSummaryResponse[]
    totalCount: number
  }> {
    const conditions = []

    if (query.status === "archived") {
      conditions.push(isNotNull(user.archivedAt))
    } else {
      conditions.push(isNull(user.archivedAt))
    }

    if (query.search) {
      const pattern = `%${query.search}%`
      conditions.push(
        or(
          ilike(user.name, pattern),
          ilike(user.email, pattern),
          ilike(user.phoneNumber, pattern)
        )
      )
    }

    if (query.departmentId) {
      conditions.push(eq(user.departmentId, query.departmentId))
    }

    if (query.designationId) {
      conditions.push(eq(user.designationId, query.designationId))
    }

    if (query.roleId) {
      conditions.push(eq(user.roleId, query.roleId))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const [countResult] = await this.db
      .select({ total: count() })
      .from(user)
      .where(whereClause)

    const totalCount = Number(countResult?.total ?? 0)

    let sortColumn
    switch (query.sortBy) {
      case "name":
        sortColumn = user.name
        break
      case "department":
        sortColumn = department.name
        break
      case "designation":
        sortColumn = designation.name
        break
      case "role":
        sortColumn = role.name
        break
      case "createdAt":
      default:
        sortColumn = user.createdAt
        break
    }

    const orderExpr =
      query.sortOrder === "asc" ? asc(sortColumn) : desc(sortColumn)
    const offset = (query.page - 1) * query.pageSize

    const rows = await this.db
      .select({
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        image: user.image,
        departmentId: user.departmentId,
        department: department.name,
        designation: designation.name,
        role: role.name,
        isRootAccount: role.locked,
        managerId: user.managerId,
        directReportCount: directReportCountExpr,
        createdAt: user.createdAt,
        archivedAt: user.archivedAt,
      })
      .from(user)
      .leftJoin(department, eq(user.departmentId, department.id))
      .leftJoin(designation, eq(user.designationId, designation.id))
      .innerJoin(role, eq(user.roleId, role.id))
      .where(whereClause)
      .orderBy(orderExpr)
      .limit(query.pageSize)
      .offset(offset)

    const items: EmployeeSummaryResponse[] = rows.map((row) => {
      const directReportCount = Number(row.directReportCount ?? 0)
      return {
        id: row.id,
        name: row.name,
        email: row.email,
        phoneNumber: row.phoneNumber,
        image: row.image,
        departmentId: row.departmentId ?? null,
        department: row.department ?? null,
        designation: row.designation ?? null,
        role: row.role,
        managerId: row.managerId ?? null,
        directReportCount,
        isActiveManager: directReportCount > 0,
        isRootAccount: row.isRootAccount,
        status: row.archivedAt ? "archived" : "active",
        createdAt:
          row.createdAt instanceof Date
            ? row.createdAt.toISOString()
            : String(row.createdAt),
        archivedAt:
          row.archivedAt instanceof Date
            ? row.archivedAt.toISOString()
            : row.archivedAt
              ? String(row.archivedAt)
              : null,
      }
    })

    return { items, totalCount }
  }

  async archive(
    id: string,
    remark?: string,
    reparentToId: string | null = null
  ): Promise<void> {
    await this.db.transaction(async (tx) => {
      await tx
        .update(user)
        .set({ managerId: reparentToId, updatedAt: new Date() })
        .where(eq(user.managerId, id))

      await tx
        .update(user)
        .set({
          archivedAt: new Date(),
          remark: remark ?? null,
          updatedAt: new Date(),
        })
        .where(eq(user.id, id))
    })
  }

  async unarchive(id: string): Promise<void> {
    await this.db
      .update(user)
      .set({
        archivedAt: null,
        remark: null,
        updatedAt: new Date(),
      })
      .where(eq(user.id, id))
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.db.delete(session).where(eq(session.userId, userId))
  }

  async delete(
    id: string,
    reparentToId: string | null = null
  ): Promise<EmployeeRecord> {
    const target = await this.findEmployeeById(id)
    if (!target) {
      throw new NotFoundError(
        "EMPLOYEE_NOT_FOUND",
        `Employee with id "${id}" was not found`,
        { employeeId: id }
      )
    }

    return this.db.transaction(async (tx) => {
      await tx
        .update(user)
        .set({ managerId: reparentToId, updatedAt: new Date() })
        .where(eq(user.managerId, id))

      await tx
        .update(department)
        .set({ leadId: null })
        .where(eq(department.leadId, id))

      await tx
        .delete(employeeDayOverride)
        .where(eq(employeeDayOverride.userId, id))
      await tx
        .delete(employeeWeeklySchedule)
        .where(eq(employeeWeeklySchedule.userId, id))

      await tx.delete(session).where(eq(session.userId, id))
      await tx.delete(account).where(eq(account.userId, id))

      await tx.delete(user).where(eq(user.id, id))

      return target
    })
  }
}

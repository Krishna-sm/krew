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
  ilike,
  isNotNull,
  isNull,
  ne,
  or,
} from "drizzle-orm"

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

export class DrizzleUserRepository implements IUserRepository {
  constructor(private readonly db: Database) {}

  async findProfileById(id: string): Promise<UserProfile | null> {
    const [row] = await this.db
      .select(profileSelect)
      .from(user)
      .where(and(eq(user.id, id), isNull(user.archivedAt)))
      .limit(1)
    return row ?? null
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
      .select()
      .from(user)
      .where(eq(user.id, id))
      .limit(1)

    return row ?? null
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
          image: input.image ?? null,
        })
        .returning()

      if (!row) {
        throw new Error("Failed to insert employee record")
      }

      return row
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

      return updated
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
        department: department.name,
        designation: designation.name,
        role: role.name,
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

    const items: EmployeeSummaryResponse[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      phoneNumber: row.phoneNumber,
      image: row.image,
      department: row.department ?? null,
      designation: row.designation ?? null,
      role: row.role,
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
    }))

    return { items, totalCount }
  }

  async archive(id: string, remark?: string): Promise<void> {
    await this.db
      .update(user)
      .set({
        archivedAt: new Date(),
        remark: remark ?? null,
        updatedAt: new Date(),
      })
      .where(eq(user.id, id))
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

  async delete(id: string): Promise<EmployeeRecord> {
    return this.db.transaction(async (tx) => {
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

      const [deleted] = await tx.delete(user).where(eq(user.id, id)).returning()

      return deleted!
    })
  }
}

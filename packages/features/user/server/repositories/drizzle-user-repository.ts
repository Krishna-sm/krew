import type { CreateEmployeeOutput } from "@krew/contracts-employee"
import type { Database } from "@krew/db"
import { department, designation, role, user } from "@krew/db/schema"
import { ConflictError } from "@krew/infra/errors"
import { and, eq, isNull } from "drizzle-orm"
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
      .select({ id: designation.id, archivedAt: designation.archivedAt })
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
}

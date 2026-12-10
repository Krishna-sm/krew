import type {
  ArchiveEmployeeInput,
  CreateEmployeeOutput,
  EmployeeListResponse,
  GetEmployeesQueryOutput,
  UpdateEmployeeOutput,
} from "@krew/contracts-employee"
import { ROLE_IDS } from "@krew/db/schema"
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "@krew/infra/errors"

import type { EmployeeRecord, UserProfile } from "../dtos/user"
import type {
  DesignationCheckRecord,
  IUserRepository,
} from "../repositories/user-repository"

export class UserService {
  constructor(private readonly users: IUserRepository) {}

  async getProfile(userId: string): Promise<UserProfile> {
    const profile = await this.users.findProfileById(userId)
    if (!profile) {
      throw new NotFoundError("USER_NOT_FOUND", "User not found", { userId })
    }
    return profile
  }

  async getEmployeeById(id: string): Promise<EmployeeRecord> {
    const employee = await this.users.findEmployeeById(id)
    if (!employee) {
      throw new NotFoundError(
        "EMPLOYEE_NOT_FOUND",
        `Employee with id "${id}" was not found`,
        { employeeId: id }
      )
    }
    return employee
  }

  private async validateManagerAssignment(
    managerId: string | null,
    departmentId: string | null,
    targetEmployeeId?: string
  ): Promise<void> {
    // NULL managerId represents reporting directly under the default Super Admin
    if (managerId === null) {
      return
    }

    if (targetEmployeeId && managerId === targetEmployeeId) {
      throw new ValidationError(
        "SELF_MANAGER_NOT_ALLOWED",
        "An employee cannot report to themselves",
        { employeeId: targetEmployeeId, managerId }
      )
    }

    const manager = await this.users.findEmployeeById(managerId)
    if (!manager) {
      throw new NotFoundError(
        "MANAGER_NOT_FOUND",
        `Reporting manager with id "${managerId}" was not found`,
        { managerId }
      )
    }

    if (manager.isRootAccount) {
      throw new ValidationError(
        "INVALID_MANAGER_REFERENCE",
        "Super Admin reporting uses null managerId rather than a direct user reference",
        { managerId }
      )
    }

    if (manager.archivedAt !== null) {
      throw new ValidationError(
        "ARCHIVED_MANAGER_NOT_ALLOWED",
        "An archived employee cannot be assigned as a reporting manager",
        { managerId }
      )
    }

    if (departmentId && manager.departmentId !== departmentId) {
      throw new ValidationError(
        "MANAGER_NOT_IN_DEPARTMENT",
        "Reporting manager must belong to the employee's department",
        { managerId, departmentId }
      )
    }

    if (targetEmployeeId) {
      const ancestors = await this.users.findAncestorIds(managerId)
      if (ancestors.includes(targetEmployeeId)) {
        throw new ValidationError(
          "CYCLIC_REPORTING_HIERARCHY",
          "Assigning this reporting manager would create a cycle in the reporting tree",
          { employeeId: targetEmployeeId, managerId }
        )
      }
    }
  }

  private resolveReparentTargetId(employee: EmployeeRecord): string | null {
    const candidate = employee.managerId ?? null
    if (!candidate || candidate === employee.id) {
      return null
    }
    return candidate
  }

  async createEmployee(params: CreateEmployeeOutput): Promise<EmployeeRecord> {
    const dept = await this.users.findDepartmentById(params.departmentId)
    if (!dept || dept.archivedAt !== null) {
      throw new NotFoundError(
        "DEPARTMENT_NOT_FOUND",
        `Department with id "${params.departmentId}" was not found`,
        { departmentId: params.departmentId }
      )
    }

    const desig = await this.users.findDesignationById(params.designationId)
    if (!desig || desig.archivedAt !== null) {
      throw new NotFoundError(
        "DESIGNATION_NOT_FOUND",
        `Designation with id "${params.designationId}" was not found`,
        { designationId: params.designationId }
      )
    }

    if (desig.departmentId && desig.departmentId !== params.departmentId) {
      throw new ValidationError(
        "DESIGNATION_NOT_IN_DEPARTMENT",
        `Designation "${desig.name}" does not belong to the selected department`,
        {
          designationId: params.designationId,
          departmentId: params.departmentId,
        }
      )
    }

    const role = await this.users.findRoleById(params.roleId)
    if (!role) {
      throw new NotFoundError(
        "ROLE_NOT_FOUND",
        `Role with id "${params.roleId}" was not found`,
        { roleId: params.roleId }
      )
    }

    if (role.locked) {
      throw new ValidationError(
        "ROLE_NOT_ASSIGNABLE",
        "The locked role cannot be assigned to an employee",
        { roleId: params.roleId }
      )
    }

    await this.validateManagerAssignment(params.managerId, params.departmentId)

    return this.users.createEmployee(params)
  }

  async updateEmployee(
    id: string,
    params: UpdateEmployeeOutput
  ): Promise<EmployeeRecord> {
    const current = await this.getEmployeeById(id)

    const effectiveDeptId = params.departmentId ?? current.departmentId
    const effectiveDesigId = params.designationId ?? current.designationId

    if (params.departmentId !== undefined) {
      const dept = await this.users.findDepartmentById(params.departmentId)
      if (!dept || dept.archivedAt !== null) {
        throw new NotFoundError(
          "DEPARTMENT_NOT_FOUND",
          `Department with id "${params.departmentId}" was not found`,
          { departmentId: params.departmentId }
        )
      }
    }

    let checkedDesig: DesignationCheckRecord | null = null
    if (params.designationId !== undefined) {
      checkedDesig = await this.users.findDesignationById(params.designationId)
      if (!checkedDesig || checkedDesig.archivedAt !== null) {
        throw new NotFoundError(
          "DESIGNATION_NOT_FOUND",
          `Designation with id "${params.designationId}" was not found`,
          { designationId: params.designationId }
        )
      }
    }

    if (effectiveDeptId && effectiveDesigId) {
      const desig =
        checkedDesig && checkedDesig.id === effectiveDesigId
          ? checkedDesig
          : await this.users.findDesignationById(effectiveDesigId)
      if (
        desig &&
        desig.departmentId &&
        desig.departmentId !== effectiveDeptId
      ) {
        throw new ValidationError(
          "DESIGNATION_NOT_IN_DEPARTMENT",
          `Designation "${desig.name}" does not belong to department`,
          {
            designationId: effectiveDesigId,
            departmentId: effectiveDeptId,
          }
        )
      }
    }

    if (params.roleId !== undefined) {
      const role = await this.users.findRoleById(params.roleId)
      if (!role) {
        throw new NotFoundError(
          "ROLE_NOT_FOUND",
          `Role with id "${params.roleId}" was not found`,
          { roleId: params.roleId }
        )
      }

      if (role.locked) {
        throw new ValidationError(
          "ROLE_NOT_ASSIGNABLE",
          "The locked role cannot be assigned to an employee",
          { roleId: params.roleId }
        )
      }
    }

    const effectiveManagerId = params.managerId ?? current.managerId
    if (params.managerId !== undefined) {
      await this.validateManagerAssignment(
        params.managerId,
        effectiveDeptId,
        id
      )
    } else if (params.departmentId !== undefined && effectiveManagerId) {
      await this.validateManagerAssignment(
        effectiveManagerId,
        effectiveDeptId,
        id
      )
    }

    return this.users.updateEmployee(id, params)
  }

  async checkAvailability(params: {
    email?: string
    phoneNumber?: string
    excludeUserId?: string
  }): Promise<{ emailAvailable: boolean; phoneAvailable: boolean }> {
    return this.users.checkAvailability(params)
  }

  async getEmployees(
    query: GetEmployeesQueryOutput
  ): Promise<EmployeeListResponse> {
    const { items, totalCount } = await this.users.findEmployees(query)
    const totalPages =
      query.pageSize > 0 ? Math.ceil(totalCount / query.pageSize) : 0
    return {
      items,
      totalCount,
      page: query.page,
      pageSize: query.pageSize,
      totalPages,
    }
  }

  async archiveEmployee(
    id: string,
    callerId: string,
    input?: ArchiveEmployeeInput
  ): Promise<void> {
    if (id === callerId) {
      throw new ValidationError(
        "CANNOT_ARCHIVE_SELF",
        "You cannot archive your own account",
        { employeeId: id }
      )
    }

    const employee = await this.getEmployeeById(id)

    const role = await this.users.findRoleById(employee.roleId)
    if (role?.locked || employee.roleId === ROLE_IDS.superAdmin) {
      throw new ValidationError(
        "CANNOT_ARCHIVE_SUPER_ADMIN",
        "The super admin cannot be archived",
        { employeeId: id }
      )
    }

    if (employee.archivedAt !== null) {
      throw new ConflictError(
        "EMPLOYEE_ALREADY_ARCHIVED",
        "Employee is already archived",
        { employeeId: id }
      )
    }

    const reparentToId = this.resolveReparentTargetId(employee)
    await this.users.archive(id, input?.remark, reparentToId)
    await this.users.deleteUserSessions(id)
  }

  async deleteEmployee(id: string, callerId: string): Promise<EmployeeRecord> {
    if (id === callerId) {
      throw new ConflictError(
        "CANNOT_DELETE_SELF",
        "You cannot delete your own account",
        { employeeId: id }
      )
    }

    const employee = await this.getEmployeeById(id)

    const role = await this.users.findRoleById(employee.roleId)
    if (role?.locked || employee.roleId === ROLE_IDS.superAdmin) {
      throw new ConflictError(
        "CANNOT_DELETE_SUPER_ADMIN",
        "The super admin cannot be deleted",
        { employeeId: id }
      )
    }

    const reparentToId = this.resolveReparentTargetId(employee)
    return this.users.delete(id, reparentToId)
  }

  async unarchiveEmployee(id: string): Promise<void> {
    const employee = await this.getEmployeeById(id)

    if (employee.archivedAt === null) {
      throw new ValidationError(
        "EMPLOYEE_NOT_ARCHIVED",
        "Employee is not archived",
        { employeeId: id }
      )
    }

    await this.users.unarchive(id)
  }
}

import type { CreateEmployeeOutput } from "@krew/contracts-employee"
import { NotFoundError, ValidationError } from "@krew/infra/errors"
import type { EmployeeRecord, UserProfile } from "../dtos/user"
import type { IUserRepository } from "../repositories/user-repository"

export class UserService {
  constructor(private readonly users: IUserRepository) {}

  async getProfile(userId: string): Promise<UserProfile> {
    const profile = await this.users.findProfileById(userId)
    if (!profile) {
      throw new NotFoundError("USER_NOT_FOUND", "User not found", { userId })
    }
    return profile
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

    return this.users.createEmployee(params)
  }
}

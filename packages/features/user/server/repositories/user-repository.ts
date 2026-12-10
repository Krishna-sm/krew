import type {
  CreateEmployeeOutput,
  EmployeeSummaryResponse,
  GetEmployeesQueryOutput,
  UpdateEmployeeOutput,
} from "@krew/contracts-employee"

import type { EmployeeRecord, UserProfile } from "../dtos/user"

export interface DepartmentCheckRecord {
  id: string
  archivedAt: Date | null
}

export interface DesignationCheckRecord {
  id: string
  name: string
  archivedAt: Date | null
  departmentId: string | null
}

export interface RoleCheckRecord {
  id: string
  locked: boolean
}

export interface IUserRepository {
  findProfileById(id: string): Promise<UserProfile | null>
  findDepartmentById(id: string): Promise<DepartmentCheckRecord | null>
  findDesignationById(id: string): Promise<DesignationCheckRecord | null>
  findRoleById(id: string): Promise<RoleCheckRecord | null>
  findEmployeeById(id: string): Promise<EmployeeRecord | null>
  findRootAccountId(): Promise<string | null>
  findAncestorIds(userId: string): Promise<string[]>
  createEmployee(input: CreateEmployeeOutput): Promise<EmployeeRecord>
  updateEmployee(
    id: string,
    input: UpdateEmployeeOutput
  ): Promise<EmployeeRecord>
  checkAvailability(params: {
    email?: string
    phoneNumber?: string
    excludeUserId?: string
  }): Promise<{ emailAvailable: boolean; phoneAvailable: boolean }>
  findEmployees(query: GetEmployeesQueryOutput): Promise<{
    items: EmployeeSummaryResponse[]
    totalCount: number
  }>
  archive(
    id: string,
    remark?: string,
    reparentToId?: string | null
  ): Promise<void>
  unarchive(id: string): Promise<void>
  delete(id: string, reparentToId?: string | null): Promise<EmployeeRecord>
  deleteUserSessions(userId: string): Promise<void>
}

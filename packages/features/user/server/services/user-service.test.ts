import type { CreateEmployeeOutput } from "@krew/contracts-employee"
import { ConflictError, NotFoundError } from "@krew/infra/errors"
import { describe, expect, it } from "vitest"
import type { EmployeeRecord, UserProfile } from "../dtos/user"
import type {
  DepartmentCheckRecord,
  DesignationCheckRecord,
  IUserRepository,
  RoleCheckRecord,
} from "../repositories/user-repository"
import { UserService } from "./user-service"

const profile: UserProfile = {
  id: "8c1f1f7e-6c1a-4e5b-9a43-3f0d2b1f4e10",
  name: "Asha Rao",
  email: "asha@krew.test",
  phoneNumber: "+919876543210",
  designationId: null,
}

const mockInput: CreateEmployeeOutput = {
  name: "Jane Doe",
  phoneNumber: "+919876543210",
  email: "jane.doe@krew.test",
  departmentId: "11111111-1111-4000-8000-000000000001",
  designationId: "22222222-2222-4000-8000-000000000001",
  roleId: "33333333-3333-4000-8000-000000000001",
  image: "https://example.com/avatar.jpg",
}

const mockEmployeeRecord: EmployeeRecord = {
  id: "44444444-4444-4000-8000-000000000001",
  name: mockInput.name,
  email: mockInput.email,
  emailVerified: false,
  phoneNumber: mockInput.phoneNumber,
  phoneNumberVerified: false,
  image: mockInput.image ?? null,
  roleId: mockInput.roleId,
  departmentId: mockInput.departmentId,
  designationId: mockInput.designationId,
  createdAt: new Date(),
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const createMockRepo = (options?: {
  profiles?: UserProfile[]
  department?: DepartmentCheckRecord | null
  designation?: DesignationCheckRecord | null
  role?: RoleCheckRecord | null
  createEmployeeResult?: EmployeeRecord
  createEmployeeError?: Error
}): IUserRepository => ({
  findProfileById: async (id) =>
    options?.profiles?.find((p) => p.id === id) ?? null,
  findDepartmentById: async (id) =>
    options?.department !== undefined
      ? options.department
      : { id, archivedAt: null },
  findDesignationById: async (id) =>
    options?.designation !== undefined
      ? options.designation
      : { id, archivedAt: null },
  findRoleById: async (id) =>
    options?.role !== undefined ? options.role : { id, locked: false },
  createEmployee: async () => {
    if (options?.createEmployeeError) {
      throw options.createEmployeeError
    }
    return options?.createEmployeeResult ?? mockEmployeeRecord
  },
})

describe("UserService.getProfile", () => {
  it("throws USER_NOT_FOUND for a missing or archived user", async () => {
    const service = new UserService(createMockRepo({ profiles: [] }))

    const error = await service.getProfile(profile.id).catch((e) => e)
    expect(error).toBeInstanceOf(NotFoundError)
    expect(error).toMatchObject({ code: "USER_NOT_FOUND" })
  })
})

describe("UserService.createEmployee", () => {
  it("creates an employee successfully when inputs are valid", async () => {
    const service = new UserService(createMockRepo())
    const result = await service.createEmployee(mockInput)
    expect(result).toEqual(mockEmployeeRecord)
  })

  it("throws DEPARTMENT_NOT_FOUND (404) when department does not exist", async () => {
    const service = new UserService(createMockRepo({ department: null }))
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "DEPARTMENT_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws DEPARTMENT_NOT_FOUND (404) when department is archived", async () => {
    const service = new UserService(
      createMockRepo({
        department: { id: mockInput.departmentId, archivedAt: new Date() },
      })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "DEPARTMENT_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws DESIGNATION_NOT_FOUND (404) when designation does not exist", async () => {
    const service = new UserService(createMockRepo({ designation: null }))
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "DESIGNATION_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws DESIGNATION_NOT_FOUND (404) when designation is archived", async () => {
    const service = new UserService(
      createMockRepo({
        designation: { id: mockInput.designationId, archivedAt: new Date() },
      })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "DESIGNATION_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws ROLE_NOT_FOUND (404) when role does not exist", async () => {
    const service = new UserService(createMockRepo({ role: null }))
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "ROLE_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws ROLE_NOT_ASSIGNABLE (400) when role is locked", async () => {
    const service = new UserService(
      createMockRepo({ role: { id: mockInput.roleId, locked: true } })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "ROLE_NOT_ASSIGNABLE",
      name: "ValidationError",
    })
  })

  it("propagates EMPLOYEE_PHONE_TAKEN (409) conflict error from repository", async () => {
    const service = new UserService(
      createMockRepo({
        createEmployeeError: new ConflictError(
          "EMPLOYEE_PHONE_TAKEN",
          "An employee with this phone number already exists"
        ),
      })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "EMPLOYEE_PHONE_TAKEN",
      name: "ConflictError",
    })
  })

  it("propagates EMPLOYEE_EMAIL_TAKEN (409) conflict error from repository", async () => {
    const service = new UserService(
      createMockRepo({
        createEmployeeError: new ConflictError(
          "EMPLOYEE_EMAIL_TAKEN",
          "An employee with this email already exists"
        ),
      })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "EMPLOYEE_EMAIL_TAKEN",
      name: "ConflictError",
    })
  })
})

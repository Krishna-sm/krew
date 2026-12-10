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
  manager: {
    id: "44444444-4444-4000-8000-000000000009",
    name: "Priya Nair",
    designation: "Engineering Manager",
    department: "Engineering",
    email: "priya@krew.test",
    phoneNumber: "+919876543211",
  },
}

const MANAGER_ID = "44444444-4444-4000-8000-000000000009"

const mockInput: CreateEmployeeOutput = {
  name: "Jane Doe",
  phoneNumber: "+919876543210",
  email: "jane.doe@krew.test",
  departmentId: "11111111-1111-4000-8000-000000000001",
  designationId: "22222222-2222-4000-8000-000000000001",
  roleId: "33333333-3333-4000-8000-000000000001",
  managerId: null,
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
  managerId: mockInput.managerId,
  directReportCount: 0,
  isActiveManager: false,
  isRootAccount: false,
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
  employee?: EmployeeRecord | null
  employeesById?: Record<string, EmployeeRecord | null>
  ancestorsById?: Record<string, string[]>
  updateEmployeeResult?: EmployeeRecord
  archiveMock?: (
    id: string,
    remark?: string,
    reparentToId?: string | null
  ) => Promise<void>
  unarchiveMock?: (id: string) => Promise<void>
  deleteMock?: (
    id: string,
    reparentToId?: string | null
  ) => Promise<EmployeeRecord>
  deleteSessionsMock?: (userId: string) => Promise<void>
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
      : {
          id,
          name: "Mock Designation",
          archivedAt: null,
          departmentId: mockInput.departmentId,
        },
  findRoleById: async (id) =>
    options?.role !== undefined ? options.role : { id, locked: false },
  findEmployeeById: async (id) => {
    if (options?.employeesById && id in options.employeesById) {
      return options.employeesById[id] ?? null
    }
    return options?.employee !== undefined
      ? options.employee
      : { ...mockEmployeeRecord, id }
  },
  findAncestorIds: async (id) => options?.ancestorsById?.[id] ?? [],
  createEmployee: async () => {
    if (options?.createEmployeeError) {
      throw options.createEmployeeError
    }
    return options?.createEmployeeResult ?? mockEmployeeRecord
  },
  updateEmployee: async (_id, input) => {
    return (
      options?.updateEmployeeResult ?? {
        ...mockEmployeeRecord,
        ...input,
        updatedAt: new Date(),
      }
    )
  },
  checkAvailability: async (params) => {
    return {
      emailAvailable: params.email !== "taken@krew.test",
      phoneAvailable: params.phoneNumber !== "+919999999999",
    }
  },
  findEmployees: async () => {
    return {
      items: [
        {
          id: mockEmployeeRecord.id,
          name: mockEmployeeRecord.name,
          email: mockEmployeeRecord.email,
          phoneNumber: mockEmployeeRecord.phoneNumber,
          image: mockEmployeeRecord.image,
          departmentId: mockInput.departmentId,
          department: "Engineering",
          designation: "Software Engineer",
          role: "employee",
          managerId: null,
          directReportCount: 0,
          isActiveManager: false,
          isRootAccount: false,
          status: "active",
          createdAt: mockEmployeeRecord.createdAt.toISOString(),
          archivedAt: null,
        },
      ],
      totalCount: 1,
    }
  },
  archive: options?.archiveMock ?? (async () => {}),
  unarchive: options?.unarchiveMock ?? (async () => {}),
  delete:
    options?.deleteMock ?? (async (id) => ({ ...mockEmployeeRecord, id })),
  deleteUserSessions: options?.deleteSessionsMock ?? (async () => {}),
})

describe("UserService.getProfile", () => {
  it("returns profile with manager details when found", async () => {
    const service = new UserService(createMockRepo({ profiles: [profile] }))

    await expect(service.getProfile(profile.id)).resolves.toEqual(profile)
  })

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
        designation: {
          id: mockInput.designationId,
          name: "Archived Designation",
          archivedAt: new Date(),
          departmentId: mockInput.departmentId,
        },
      })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "DESIGNATION_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws DESIGNATION_NOT_IN_DEPARTMENT (400) when designation belongs to a different department", async () => {
    const service = new UserService(
      createMockRepo({
        designation: {
          id: mockInput.designationId,
          name: "Wrong Dept Designation",
          archivedAt: null,
          departmentId: "99999999-9999-4000-8000-000000000001",
        },
      })
    )
    await expect(service.createEmployee(mockInput)).rejects.toMatchObject({
      code: "DESIGNATION_NOT_IN_DEPARTMENT",
      name: "ValidationError",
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

describe("UserService.getEmployeeById", () => {
  it("returns employee when found", async () => {
    const service = new UserService(createMockRepo())
    const emp = await service.getEmployeeById(
      "44444444-4444-4000-8000-000000000001"
    )
    expect(emp.name).toBe("Jane Doe")
  })

  it("throws EMPLOYEE_NOT_FOUND (404) when employee does not exist", async () => {
    const service = new UserService(createMockRepo({ employee: null }))
    await expect(service.getEmployeeById("missing-id")).rejects.toMatchObject({
      code: "EMPLOYEE_NOT_FOUND",
      name: "NotFoundError",
    })
  })
})

describe("UserService.updateEmployee", () => {
  it("updates employee successfully", async () => {
    const service = new UserService(createMockRepo())
    const updated = await service.updateEmployee(
      "44444444-4444-4000-8000-000000000001",
      { name: "Jane Updated" }
    )
    expect(updated.name).toBe("Jane Updated")
  })

  it("throws EMPLOYEE_NOT_FOUND when employee does not exist", async () => {
    const service = new UserService(createMockRepo({ employee: null }))
    await expect(
      service.updateEmployee("missing-id", { name: "Test" })
    ).rejects.toMatchObject({
      code: "EMPLOYEE_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws ROLE_NOT_ASSIGNABLE (400) when updating to locked role", async () => {
    const service = new UserService(
      createMockRepo({ role: { id: "locked-role", locked: true } })
    )
    await expect(
      service.updateEmployee("44444444-4444-4000-8000-000000000001", {
        roleId: "locked-role",
      })
    ).rejects.toMatchObject({
      code: "ROLE_NOT_ASSIGNABLE",
      name: "ValidationError",
    })
  })

  it("throws DESIGNATION_NOT_IN_DEPARTMENT (400) when updating department to one that doesn't match designation", async () => {
    const service = new UserService(
      createMockRepo({
        designation: {
          id: mockInput.designationId,
          name: "Designation",
          archivedAt: null,
          departmentId: mockInput.departmentId,
        },
      })
    )
    await expect(
      service.updateEmployee("44444444-4444-4000-8000-000000000001", {
        departmentId: "99999999-9999-4000-8000-000000000001",
      })
    ).rejects.toMatchObject({
      code: "DESIGNATION_NOT_IN_DEPARTMENT",
      name: "ValidationError",
    })
  })
})

describe("UserService.checkAvailability", () => {
  it("checks email and phone availability", async () => {
    const service = new UserService(createMockRepo())
    const res = await service.checkAvailability({
      email: "new@krew.test",
      phoneNumber: "+919876543210",
    })
    expect(res.emailAvailable).toBe(true)
    expect(res.phoneAvailable).toBe(true)

    const takenRes = await service.checkAvailability({
      email: "taken@krew.test",
      phoneNumber: "+919999999999",
    })
    expect(takenRes.emailAvailable).toBe(false)
    expect(takenRes.phoneAvailable).toBe(false)
  })
})

describe("UserService.getEmployees", () => {
  it("returns paginated employee list with totalCount and totalPages", async () => {
    const service = new UserService(createMockRepo())
    const res = await service.getEmployees({
      status: "active",
      page: 1,
      pageSize: 20,
      sortBy: "createdAt",
      sortOrder: "desc",
    })
    expect(res.items).toHaveLength(1)
    expect(res.items[0]?.name).toBe(mockInput.name)
    expect(res.items[0]?.department).toBe("Engineering")
    expect(res.items[0]?.role).toBe("employee")
    expect(res.totalCount).toBe(1)
    expect(res.totalPages).toBe(1)
    expect(res.page).toBe(1)
    expect(res.pageSize).toBe(20)
  })
})

describe("UserService.archiveEmployee", () => {
  it("rejects archiving own account", async () => {
    const service = new UserService(createMockRepo())
    await expect(
      service.archiveEmployee(mockEmployeeRecord.id, mockEmployeeRecord.id)
    ).rejects.toMatchObject({
      code: "CANNOT_ARCHIVE_SELF",
      name: "ValidationError",
    })
  })

  it("throws EMPLOYEE_NOT_FOUND if employee does not exist", async () => {
    const service = new UserService(createMockRepo({ employee: null }))
    await expect(
      service.archiveEmployee("non-existent-id", "caller-id")
    ).rejects.toMatchObject({
      code: "EMPLOYEE_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("rejects archiving super admin", async () => {
    const service = new UserService(
      createMockRepo({
        role: { id: "role-super-admin", locked: true },
      })
    )
    await expect(
      service.archiveEmployee(mockEmployeeRecord.id, "caller-id")
    ).rejects.toMatchObject({
      code: "CANNOT_ARCHIVE_SUPER_ADMIN",
      name: "ValidationError",
    })
  })

  it("rejects archiving already archived employee", async () => {
    const service = new UserService(
      createMockRepo({
        employee: {
          ...mockEmployeeRecord,
          archivedAt: new Date(),
        },
      })
    )
    await expect(
      service.archiveEmployee(mockEmployeeRecord.id, "caller-id")
    ).rejects.toMatchObject({
      code: "EMPLOYEE_ALREADY_ARCHIVED",
      name: "ConflictError",
    })
  })

  it("archives employee with remark and invalidates sessions", async () => {
    let archivedId = ""
    let archivedRemark: string | undefined
    let deletedSessionsUserId = ""

    const service = new UserService(
      createMockRepo({
        archiveMock: async (id, remark) => {
          archivedId = id
          archivedRemark = remark
        },
        deleteSessionsMock: async (userId) => {
          deletedSessionsUserId = userId
        },
      })
    )

    await service.archiveEmployee(mockEmployeeRecord.id, "caller-id", {
      remark: "Resigned",
    })

    expect(archivedId).toBe(mockEmployeeRecord.id)
    expect(archivedRemark).toBe("Resigned")
    expect(deletedSessionsUserId).toBe(mockEmployeeRecord.id)
  })
})

describe("UserService.unarchiveEmployee", () => {
  it("throws EMPLOYEE_NOT_FOUND if employee does not exist", async () => {
    const service = new UserService(createMockRepo({ employee: null }))
    await expect(
      service.unarchiveEmployee("non-existent-id")
    ).rejects.toMatchObject({
      code: "EMPLOYEE_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("rejects unarchiving active employee", async () => {
    const service = new UserService(
      createMockRepo({
        employee: { ...mockEmployeeRecord, archivedAt: null },
      })
    )
    await expect(
      service.unarchiveEmployee(mockEmployeeRecord.id)
    ).rejects.toMatchObject({
      code: "EMPLOYEE_NOT_ARCHIVED",
      name: "ValidationError",
    })
  })

  it("unarchives employee successfully", async () => {
    let unarchivedId = ""

    const service = new UserService(
      createMockRepo({
        employee: { ...mockEmployeeRecord, archivedAt: new Date() },
        unarchiveMock: async (id) => {
          unarchivedId = id
        },
      })
    )

    await service.unarchiveEmployee(mockEmployeeRecord.id)
    expect(unarchivedId).toBe(mockEmployeeRecord.id)
  })

  describe("UserService.deleteEmployee", () => {
    it("rejects self deletion with CANNOT_DELETE_SELF", async () => {
      const service = new UserService(createMockRepo())

      await expect(
        service.deleteEmployee(mockEmployeeRecord.id, mockEmployeeRecord.id)
      ).rejects.toMatchObject({
        code: "CANNOT_DELETE_SELF",
        name: "ConflictError",
      })
    })

    it("throws NotFoundError when employee does not exist", async () => {
      const service = new UserService(createMockRepo({ employee: null }))

      await expect(
        service.deleteEmployee("missing-id", "caller-id")
      ).rejects.toMatchObject({
        code: "EMPLOYEE_NOT_FOUND",
        name: "NotFoundError",
      })
    })

    it("rejects deleting super admin with CANNOT_DELETE_SUPER_ADMIN", async () => {
      const service = new UserService(
        createMockRepo({
          employee: {
            ...mockEmployeeRecord,
            roleId: "00000000-0000-4000-8000-000000000001",
          },
          role: {
            id: "00000000-0000-4000-8000-000000000001",
            locked: true,
          },
        })
      )

      await expect(
        service.deleteEmployee(mockEmployeeRecord.id, "caller-id")
      ).rejects.toMatchObject({
        code: "CANNOT_DELETE_SUPER_ADMIN",
        name: "ConflictError",
      })
    })

    it("deletes employee successfully and returns deleted document", async () => {
      let deletedId = ""
      const service = new UserService(
        createMockRepo({
          deleteMock: async (id) => {
            deletedId = id
            return { ...mockEmployeeRecord, id }
          },
        })
      )

      const result = await service.deleteEmployee(
        mockEmployeeRecord.id,
        "caller-id"
      )
      expect(deletedId).toBe(mockEmployeeRecord.id)
      expect(result.id).toBe(mockEmployeeRecord.id)
    })
  })
})

describe("UserService reporting tree invariants", () => {
  it("throws MANAGER_NOT_FOUND when managerId does not exist", async () => {
    const service = new UserService(
      createMockRepo({
        employeesById: { [MANAGER_ID]: null },
      })
    )
    await expect(
      service.createEmployee({ ...mockInput, managerId: MANAGER_ID })
    ).rejects.toMatchObject({
      code: "MANAGER_NOT_FOUND",
      name: "NotFoundError",
    })
  })

  it("throws ARCHIVED_MANAGER_NOT_ALLOWED when manager is archived", async () => {
    const service = new UserService(
      createMockRepo({
        employeesById: {
          [MANAGER_ID]: {
            ...mockEmployeeRecord,
            id: MANAGER_ID,
            archivedAt: new Date(),
          },
        },
      })
    )
    await expect(
      service.createEmployee({ ...mockInput, managerId: MANAGER_ID })
    ).rejects.toMatchObject({
      code: "ARCHIVED_MANAGER_NOT_ALLOWED",
      name: "ValidationError",
    })
  })

  it("rejects assigning super_admin DB user UUID directly via INVALID_MANAGER_REFERENCE", async () => {
    const rootUuid = "00000000-0000-4000-8000-000000000001"
    const service = new UserService(
      createMockRepo({
        employeesById: {
          [rootUuid]: {
            ...mockEmployeeRecord,
            id: rootUuid,
            departmentId: null,
            designationId: null,
            managerId: null,
            isRootAccount: true,
          },
        },
      })
    )
    await expect(
      service.createEmployee({ ...mockInput, managerId: rootUuid })
    ).rejects.toMatchObject({
      code: "INVALID_MANAGER_REFERENCE",
      name: "ValidationError",
    })
  })

  it("rejects self-assignment and cyclic reporting hierarchy on updateEmployee", async () => {
    const empA = "44444444-4444-4000-8000-000000000010"
    const empB = "44444444-4444-4000-8000-000000000020"
    const service = new UserService(
      createMockRepo({
        employeesById: {
          [empA]: { ...mockEmployeeRecord, id: empA },
          [empB]: { ...mockEmployeeRecord, id: empB, managerId: empA },
        },
        ancestorsById: {
          [empB]: [empA],
        },
      })
    )

    await expect(
      service.updateEmployee(empA, { managerId: empA })
    ).rejects.toMatchObject({ code: "SELF_MANAGER_NOT_ALLOWED" })

    await expect(
      service.updateEmployee(empA, { managerId: empB })
    ).rejects.toMatchObject({ code: "CYCLIC_REPORTING_HIERARCHY" })
  })

  it("auto-reparents direct reports to the archived manager's own manager (including null for Super Admin)", async () => {
    const midManagerId = "44444444-4444-4000-8000-000000000030"
    let capturedReparentTo: string | null | undefined

    const serviceWithNullParent = new UserService(
      createMockRepo({
        employee: {
          ...mockEmployeeRecord,
          id: midManagerId,
          managerId: null,
        },
        archiveMock: async (_id, _remark, reparentToId) => {
          capturedReparentTo = reparentToId
        },
      })
    )

    await serviceWithNullParent.archiveEmployee(midManagerId, "caller-id")
    expect(capturedReparentTo).toBeNull()

    const serviceWithParent = new UserService(
      createMockRepo({
        employee: {
          ...mockEmployeeRecord,
          id: midManagerId,
          managerId: MANAGER_ID,
        },
        archiveMock: async (_id, _remark, reparentToId) => {
          capturedReparentTo = reparentToId
        },
      })
    )

    await serviceWithParent.archiveEmployee(midManagerId, "caller-id")
    expect(capturedReparentTo).toBe(MANAGER_ID)
  })

  it("rejects reporting manager from a different department and allows null (Super Admin) across departments", async () => {
    const otherDeptId = "99999999-9999-4000-8000-000000000099"
    const otherDeptManagerId = "44444444-4444-4000-8000-000000000040"
    const empA = "44444444-4444-4000-8000-000000000010"

    const service = new UserService(
      createMockRepo({
        employeesById: {
          [otherDeptManagerId]: {
            ...mockEmployeeRecord,
            id: otherDeptManagerId,
            departmentId: otherDeptId,
            isRootAccount: false,
          },
          [empA]: {
            ...mockEmployeeRecord,
            id: empA,
            departmentId: mockInput.departmentId,
            managerId: otherDeptManagerId,
          },
        },
      })
    )

    // NULL (Super Admin) is valid for any department
    await expect(
      service.createEmployee({ ...mockInput, managerId: null })
    ).resolves.toBeDefined()

    // Cross-department non-null manager is rejected on create
    await expect(
      service.createEmployee({ ...mockInput, managerId: otherDeptManagerId })
    ).rejects.toMatchObject({ code: "MANAGER_NOT_IN_DEPARTMENT" })

    // Cross-department non-null manager is rejected on update
    await expect(
      service.updateEmployee(empA, { managerId: otherDeptManagerId })
    ).rejects.toMatchObject({ code: "MANAGER_NOT_IN_DEPARTMENT" })
  })
})

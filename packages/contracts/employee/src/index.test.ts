import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { describe, expect, it } from "vitest"

import {
  archiveEmployeeResponseSchema,
  archiveEmployeeSchema,
  checkEmployeeAvailabilityQuerySchema,
  createEmployeeSchema,
  employeeAvailabilityResponseSchema,
  employeeIdParamSchema,
  employeeListResponseSchema,
  employeeResponseSchema,
  employeeSummaryResponseSchema,
  getEmployeesQuerySchema,
  unarchiveEmployeeResponseSchema,
  updateEmployeeSchema,
  type CreateEmployeeInput,
} from "./index"

const validEmployee: CreateEmployeeInput = {
  name: "Jane Doe",
  phoneNumber: "+919876543210",
  email: "jane.doe@example.com",
  departmentId: "00000000-0000-4000-8000-000000000001",
  designationId: "00000000-0000-4000-9000-000000000001",
  roleId: "00000000-0000-4000-8000-000000000004",
  managerId: "00000000-0000-4000-8000-000000000000",
}

describe("createEmployeeSchema", () => {
  it("accepts a valid payload without image", () => {
    const parsed = createEmployeeSchema.safeParse(validEmployee)
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.name).toBe("Jane Doe")
      expect(parsed.data.email).toBe("jane.doe@example.com")
      expect(parsed.data.image).toBeNull()
    }
  })

  it("accepts a valid payload with a valid image URL", () => {
    const parsed = createEmployeeSchema.safeParse({
      ...validEmployee,
      image: "https://example.com/avatar.jpg",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.image).toBe("https://example.com/avatar.jpg")
    }
  })

  it("lowercases email and sanitizes name", () => {
    const parsed = createEmployeeSchema.safeParse({
      ...validEmployee,
      name: "  Jane   Doe  ",
      email: "  Jane.Doe@EXAMPLE.COM  ",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.name).toBe("Jane Doe")
      expect(parsed.data.email).toBe("jane.doe@example.com")
    }
  })

  it("accepts null managerId on create (explicit Super Admin selection)", () => {
    const parsed = createEmployeeSchema.safeParse({
      ...validEmployee,
      managerId: null,
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.managerId).toBeNull()
    }
  })

  it.each([
    ["missing name", { ...validEmployee, name: undefined }],
    ["name too short", { ...validEmployee, name: "J" }],
    ["name too long", { ...validEmployee, name: "A".repeat(101) }],
    ["missing phoneNumber", { ...validEmployee, phoneNumber: undefined }],
    ["non-E.164 phoneNumber", { ...validEmployee, phoneNumber: "9876543210" }],
    ["invalid E.164 prefix", { ...validEmployee, phoneNumber: "+99912345678" }],
    ["missing email", { ...validEmployee, email: undefined }],
    ["invalid email format", { ...validEmployee, email: "not-an-email" }],
    ["missing departmentId", { ...validEmployee, departmentId: undefined }],
    [
      "invalid departmentId uuid",
      { ...validEmployee, departmentId: "not-a-uuid" },
    ],
    ["missing designationId", { ...validEmployee, designationId: undefined }],
    [
      "invalid designationId uuid",
      { ...validEmployee, designationId: "not-a-uuid" },
    ],
    ["missing roleId", { ...validEmployee, roleId: undefined }],
    ["invalid roleId uuid", { ...validEmployee, roleId: "not-a-uuid" }],
    ["missing managerId", { ...validEmployee, managerId: undefined }],
    ["invalid managerId uuid", { ...validEmployee, managerId: "not-a-uuid" }],
    ["invalid image URL", { ...validEmployee, image: "not-a-url" }],
    [
      "image URL exceeding 2048 chars",
      { ...validEmployee, image: `https://example.com/${"a".repeat(2048)}` },
    ],
    ["unknown extra keys", { ...validEmployee, extra: "disallowed" }],
  ])("rejects %s", (_, payload) => {
    expect(createEmployeeSchema.safeParse(payload).success).toBe(false)
  })
})

describe("employeeResponseSchema", () => {
  const validResponse = {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Jane Doe",
    email: "jane.doe@example.com",
    emailVerified: false,
    phoneNumber: "+919876543210",
    phoneNumberVerified: false,
    image: null,
    roleId: "00000000-0000-4000-8000-000000000004",
    departmentId: "00000000-0000-4000-8000-000000000001",
    designationId: "00000000-0000-4000-9000-000000000001",
    managerId: "00000000-0000-4000-8000-000000000000",
    directReportCount: 0,
    isActiveManager: false,
    isRootAccount: false,
    createdAt: new Date().toISOString(),
    updatedAt: null,
    archivedAt: null,
    remark: null,
  }

  it("validates valid employee response", () => {
    expect(employeeResponseSchema.safeParse(validResponse).success).toBe(true)
  })

  it("rejects invalid response with missing fields or extra keys", () => {
    expect(
      employeeResponseSchema.safeParse({ ...validResponse, extra: 123 }).success
    ).toBe(false)
    expect(
      employeeResponseSchema.safeParse({ ...validResponse, id: undefined })
        .success
    ).toBe(false)
    expect(
      employeeResponseSchema.safeParse({ ...validResponse, email: "bad-email" })
        .success
    ).toBe(false)
  })
})

describe("updateEmployeeSchema", () => {
  it("accepts empty object (no-op update)", () => {
    const parsed = updateEmployeeSchema.safeParse({})
    expect(parsed.success).toBe(true)
  })

  it("accepts partial updates", () => {
    const parsed = updateEmployeeSchema.safeParse({
      name: "Updated Name",
      departmentId: "00000000-0000-4000-8000-000000000002",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.name).toBe("Updated Name")
      expect(parsed.data.departmentId).toBe(
        "00000000-0000-4000-8000-000000000002"
      )
    }
  })

  it("accepts null managerId on update and rejects invalid managerId uuid", () => {
    expect(
      updateEmployeeSchema.safeParse({ email: "not-an-email" }).success
    ).toBe(false)
    const nullMgr = updateEmployeeSchema.safeParse({ managerId: null })
    expect(nullMgr.success).toBe(true)
    if (nullMgr.success) {
      expect(nullMgr.data.managerId).toBeNull()
    }
    expect(
      updateEmployeeSchema.safeParse({ managerId: "not-a-uuid" }).success
    ).toBe(false)
  })
})

describe("checkEmployeeAvailabilityQuerySchema", () => {
  it("accepts empty query or undefined params", () => {
    const parsed = checkEmployeeAvailabilityQuerySchema.safeParse({})
    expect(parsed.success).toBe(true)
  })

  it("preprocesses empty strings to undefined", () => {
    const parsed = checkEmployeeAvailabilityQuerySchema.safeParse({
      email: "  ",
      phoneNumber: "",
      excludeUserId: "",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.email).toBeUndefined()
      expect(parsed.data.phoneNumber).toBeUndefined()
      expect(parsed.data.excludeUserId).toBeUndefined()
    }
  })

  it("validates valid email and e164 phone", () => {
    const parsed = checkEmployeeAvailabilityQuerySchema.safeParse({
      email: "  Test@Example.Com ",
      phoneNumber: "+919876543210",
      excludeUserId: "00000000-0000-4000-8000-000000000001",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.email).toBe("test@example.com")
      expect(parsed.data.phoneNumber).toBe("+919876543210")
      expect(parsed.data.excludeUserId).toBe(
        "00000000-0000-4000-8000-000000000001"
      )
    }
  })
})

describe("employeeAvailabilityResponseSchema", () => {
  it("validates boolean availability flags", () => {
    const parsed = employeeAvailabilityResponseSchema.safeParse({
      emailAvailable: true,
      phoneAvailable: false,
    })
    expect(parsed.success).toBe(true)
  })
})

describe("getEmployeesQuerySchema", () => {
  it("applies defaults for page, pageSize, status, sortBy, sortOrder", () => {
    const parsed = getEmployeesQuerySchema.safeParse({})
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.page).toBe(1)
      expect(parsed.data.pageSize).toBe(DEFAULT_PAGE_SIZE)
      expect(parsed.data.status).toBe("active")
      expect(parsed.data.sortBy).toBe("createdAt")
      expect(parsed.data.sortOrder).toBe("desc")
    }
  })

  it("coerces string numbers and converts empty strings to undefined", () => {
    const parsed = getEmployeesQuerySchema.safeParse({
      search: "",
      departmentId: "",
      page: "2",
      pageSize: "50",
      status: "archived",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.search).toBeUndefined()
      expect(parsed.data.departmentId).toBeUndefined()
      expect(parsed.data.page).toBe(2)
      expect(parsed.data.pageSize).toBe(50)
      expect(parsed.data.status).toBe("archived")
    }
  })
})

describe("employeeSummaryResponseSchema", () => {
  it("validates employee summary with null department and designation", () => {
    const parsed = employeeSummaryResponseSchema.safeParse({
      id: "00000000-0000-4000-8000-000000000001",
      name: "Jane Doe",
      email: "jane@example.com",
      phoneNumber: "+919876543210",
      image: null,
      departmentId: null,
      department: null,
      designation: null,
      role: "employee",
      managerId: "00000000-0000-4000-8000-000000000000",
      directReportCount: 0,
      isActiveManager: false,
      isRootAccount: false,
      status: "active",
      createdAt: new Date().toISOString(),
      archivedAt: null,
    })
    expect(parsed.success).toBe(true)
  })
})

describe("employeeListResponseSchema", () => {
  it("validates employee list response with summary items", () => {
    const parsed = employeeListResponseSchema.safeParse({
      items: [
        {
          id: "00000000-0000-4000-8000-000000000001",
          name: "John Doe",
          email: "john@example.com",
          phoneNumber: "+919876543210",
          image: null,
          departmentId: "00000000-0000-4000-8000-000000000002",
          department: "Engineering",
          designation: "Software Engineer",
          role: "employee",
          managerId: "00000000-0000-4000-8000-000000000000",
          directReportCount: 2,
          isActiveManager: true,
          isRootAccount: false,
          status: "active",
          createdAt: new Date().toISOString(),
          archivedAt: null,
        },
      ],
      totalCount: 1,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    })
    expect(parsed.success).toBe(true)
  })
})

describe("archiveEmployeeSchema", () => {
  it("accepts empty object or undefined remark", () => {
    const parsed = archiveEmployeeSchema.safeParse({})
    expect(parsed.success).toBe(true)
  })

  it("accepts a valid remark", () => {
    const parsed = archiveEmployeeSchema.safeParse({
      remark: "Resigned to pursue other opportunities",
    })
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.remark).toBe("Resigned to pursue other opportunities")
    }
  })

  it("rejects remark exceeding 500 characters", () => {
    const parsed = archiveEmployeeSchema.safeParse({
      remark: "a".repeat(501),
    })
    expect(parsed.success).toBe(false)
  })
})

describe("employeeIdParamSchema", () => {
  it("accepts a valid uuid", () => {
    expect(
      employeeIdParamSchema.safeParse({
        id: "00000000-0000-4000-8000-000000000001",
      }).success
    ).toBe(true)
  })

  it("rejects an invalid uuid", () => {
    expect(
      employeeIdParamSchema.safeParse({ id: "invalid-uuid" }).success
    ).toBe(false)
  })
})

describe("archiveEmployeeResponseSchema & unarchiveEmployeeResponseSchema", () => {
  it("validates archive and unarchive success responses", () => {
    expect(
      archiveEmployeeResponseSchema.safeParse({ success: true }).success
    ).toBe(true)
    expect(
      unarchiveEmployeeResponseSchema.safeParse({ success: true }).success
    ).toBe(true)
  })
})

import { describe, expect, it } from "vitest"
import {
  createEmployeeSchema,
  employeeResponseSchema,
  type CreateEmployeeInput,
} from "./index"

const validEmployee: CreateEmployeeInput = {
  name: "Jane Doe",
  phoneNumber: "+919876543210",
  email: "jane.doe@example.com",
  departmentId: "00000000-0000-4000-8000-000000000001",
  designationId: "00000000-0000-4000-9000-000000000001",
  roleId: "00000000-0000-4000-8000-000000000004",
}

describe("createEmployeeSchema", () => {
  it("accepts a valid payload without image", () => {
    const parsed = createEmployeeSchema.safeParse(validEmployee)
    expect(parsed.success).toBe(true)
    if (parsed.success) {
      expect(parsed.data.name).toBe("Jane Doe")
      expect(parsed.data.email).toBe("jane.doe@example.com")
      expect(parsed.data.image).toBeUndefined()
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

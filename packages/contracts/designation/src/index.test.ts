import { describe, expect, it } from "vitest"
import {
  archiveDesignationResponseSchema,
  archiveDesignationSchema,
  bulkTransferMembersSchema,
  createDesignationSchema,
  DESIGNATION_VALIDATION_KEYS,
  designationIdParamSchema,
  designationListResponseSchema,
  designationResponseSchema,
  designationSummaryResponseSchema,
  listDesignationsQuerySchema,
  transferMembersResponseSchema,
  unarchiveDesignationResponseSchema,
  updateDesignationSchema,
} from "./index"

describe("createDesignationSchema", () => {
  it("sanitizes spaces and accepts valid input", () => {
    const parsed = createDesignationSchema.parse({
      name: "  Staff   Engineer  ",
      description: "  Leads technical architecture   ",
    })
    expect(parsed).toEqual({
      name: "Staff Engineer",
      description: "Leads technical architecture",
    })
  })

  it("fails when name is missing or empty, returning translation key", () => {
    const res = createDesignationSchema.safeParse({ name: "   " })
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0]?.message).toBe(
        DESIGNATION_VALIDATION_KEYS.nameRequired
      )
    }
  })

  it("fails when name is shorter than 2 characters, returning translation key", () => {
    const res = createDesignationSchema.safeParse({ name: " A " })
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0]?.message).toBe(
        DESIGNATION_VALIDATION_KEYS.nameTooShort
      )
    }
  })

  it("fails when name is longer than 100 characters", () => {
    const res = createDesignationSchema.safeParse({ name: "A".repeat(101) })
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0]?.message).toBe(
        DESIGNATION_VALIDATION_KEYS.nameTooLong
      )
    }
  })

  it("fails when description exceeds 500 characters", () => {
    const res = createDesignationSchema.safeParse({
      name: "Architect",
      description: "D".repeat(501),
    })
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0]?.message).toBe(
        DESIGNATION_VALIDATION_KEYS.descriptionTooLong
      )
    }
  })
})

describe("updateDesignationSchema", () => {
  it("allows partial updates and nullable description", () => {
    const parsed = updateDesignationSchema.parse({
      description: null,
    })
    expect(parsed).toEqual({ description: null })
  })

  it("sanitizes name on update", () => {
    const parsed = updateDesignationSchema.parse({
      name: "  Principal   Engineer ",
    })
    expect(parsed).toEqual({ name: "Principal Engineer" })
  })
})

describe("listDesignationsQuerySchema", () => {
  it("defaults includeArchived to false", () => {
    const parsed = listDesignationsQuerySchema.parse({})
    expect(parsed.includeArchived).toBe(false)
  })

  it("parses includeArchived boolean string", () => {
    const parsed = listDesignationsQuerySchema.parse({
      includeArchived: "true",
    })
    expect(parsed.includeArchived).toBe(true)
  })
})

describe("bulkTransferMembersSchema", () => {
  it("validates userIds array and target uuid", () => {
    const valid = bulkTransferMembersSchema.parse({
      userIds: ["11111111-1111-4111-8111-111111111111"],
      targetDesignationId: "22222222-2222-4222-8222-222222222222",
    })
    expect(valid.userIds).toHaveLength(1)
  })

  it("rejects empty userIds array", () => {
    const res = bulkTransferMembersSchema.safeParse({
      userIds: [],
      targetDesignationId: "22222222-2222-4222-8222-222222222222",
    })
    expect(res.success).toBe(false)
  })
})

describe("archiveDesignationSchema", () => {
  it("accepts reassignTo and remark", () => {
    const parsed = archiveDesignationSchema.parse({
      reassignTo: "22222222-2222-4222-8222-222222222222",
      remark: "  Role consolidated into Senior Engineer  ",
    })
    expect(parsed.remark).toBe("Role consolidated into Senior Engineer")
  })
})

describe("response schemas", () => {
  const sample = {
    id: "00000000-0000-4000-9000-000000000001",
    name: "Intern",
    description: "Internship role",
    createdAt: new Date().toISOString(),
    updatedAt: null,
    archivedAt: null,
    remark: null,
  }

  it("parses designationResponseSchema", () => {
    expect(() => designationResponseSchema.parse(sample)).not.toThrow()
  })

  it("parses designationSummaryResponseSchema with headcount", () => {
    const summary = { ...sample, headcount: 5 }
    expect(designationSummaryResponseSchema.parse(summary)).toEqual(summary)
  })

  it("parses designationListResponseSchema", () => {
    const list = [{ ...sample, headcount: 3 }]
    expect(designationListResponseSchema.parse(list)).toHaveLength(1)
  })

  it("parses transferMembersResponseSchema", () => {
    expect(
      transferMembersResponseSchema.parse({ transferredCount: 2 })
    ).toEqual({
      transferredCount: 2,
    })
  })

  it("parses archiveDesignationResponseSchema", () => {
    expect(
      archiveDesignationResponseSchema.parse({
        success: true,
        reassignedCount: 4,
      })
    ).toEqual({
      success: true,
      reassignedCount: 4,
    })
  })

  it("parses unarchiveDesignationResponseSchema", () => {
    expect(unarchiveDesignationResponseSchema.parse({ success: true })).toEqual(
      {
        success: true,
      }
    )
  })

  it("validates designationIdParamSchema", () => {
    expect(
      designationIdParamSchema.parse({
        id: "00000000-0000-4000-9000-000000000001",
      })
    ).toEqual({ id: "00000000-0000-4000-9000-000000000001" })
  })
})

import { describe, expect, it } from "vitest"

import {
  archiveDepartmentSchema,
  bulkTransferMembersSchema,
  createDepartmentSchema,
  departmentIdParamSchema,
  departmentSlugParamSchema,
  listDepartmentsQuerySchema,
  toSlug,
  updateDepartmentSchema,
} from "./index"

describe("toSlug utility", () => {
  it("converts simple single-word titles to lowercase slug", () => {
    expect(toSlug("Programming")).toBe("programming")
    expect(toSlug("DevOps")).toBe("devops")
    expect(toSlug("iOS")).toBe("ios")
  })

  it("converts multi-word titles with spaces to hyphenated slug", () => {
    expect(toSlug("Human Resource")).toBe("human-resource")
    expect(toSlug("Information Technology")).toBe("information-technology")
    expect(toSlug("Cloud & Infrastructure")).toBe("cloud-infrastructure")
  })

  it("handles extra whitespace, tabs and underscores", () => {
    expect(toSlug("   Mobile    Engineering   ")).toBe("mobile-engineering")
    expect(toSlug("Web_and_Mobile_Apps")).toBe("web-and-mobile-apps")
  })

  it("normalizes accented diacritics and strips special characters", () => {
    expect(toSlug("Café & Résumé")).toBe("cafe-resume")
    expect(toSlug("Quality Assurance (QA)!")).toBe("quality-assurance-qa")
    expect(toSlug("Product #1 - Growth")).toBe("product-1-growth")
  })

  it("strips multiple consecutive dashes", () => {
    expect(toSlug("Core---Platform")).toBe("core-platform")
  })
})

describe("createDepartmentSchema", () => {
  it("validates valid input and transforms code to uppercase", () => {
    const valid = createDepartmentSchema.safeParse({
      name: "Human Resource",
      code: "hr",
      description: "People Operations & Culture",
    })
    expect(valid.success).toBe(true)
    if (valid.success) {
      expect(valid.data.name).toBe("Human Resource")
      expect(valid.data.code).toBe("HR")
    }
  })

  it("accepts valid optional leadId uuid", () => {
    const leadId = crypto.randomUUID()
    const valid = createDepartmentSchema.safeParse({
      name: "DevOps",
      code: "DEVOPS",
      leadId,
    })
    expect(valid.success).toBe(true)
    if (valid.success) {
      expect(valid.data.leadId).toBe(leadId)
    }
  })

  it("rejects short or empty name", () => {
    const result = createDepartmentSchema.safeParse({
      name: "A",
      code: "PROG",
    })
    expect(result.success).toBe(false)
  })

  it("rejects invalid code with special characters", () => {
    const result = createDepartmentSchema.safeParse({
      name: "DevOps",
      code: "DEV@OPS",
    })
    expect(result.success).toBe(false)
  })
})

describe("updateDepartmentSchema", () => {
  it("allows updating partial fields", () => {
    const result = updateDepartmentSchema.safeParse({
      name: "Engineering",
    })
    expect(result.success).toBe(true)
  })

  it("allows nullifying leadId", () => {
    const result = updateDepartmentSchema.safeParse({
      leadId: null,
    })
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.leadId).toBeNull()
    }
  })
})

describe("bulkTransferMembersSchema", () => {
  it("validates array of userIds and targetDepartmentId", () => {
    const result = bulkTransferMembersSchema.safeParse({
      userIds: [crypto.randomUUID()],
      targetDepartmentId: crypto.randomUUID(),
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty userIds array", () => {
    const result = bulkTransferMembersSchema.safeParse({
      userIds: [],
      targetDepartmentId: crypto.randomUUID(),
    })
    expect(result.success).toBe(false)
  })
})

describe("archiveDepartmentSchema", () => {
  it("accepts valid remark string", () => {
    const result = archiveDepartmentSchema.safeParse({
      remark: "Merged into Engineering team",
    })
    expect(result.success).toBe(true)
  })

  it("rejects empty or whitespace-only remark", () => {
    const result = archiveDepartmentSchema.safeParse({
      remark: "   ",
    })
    expect(result.success).toBe(false)
  })
})

describe("listDepartmentsQuerySchema", () => {
  it("parses includeArchived from its query-string form", () => {
    expect(
      listDepartmentsQuerySchema.parse({ includeArchived: "false" })
    ).toEqual({ includeArchived: false })
    expect(
      listDepartmentsQuerySchema.parse({ includeArchived: "true" })
    ).toEqual({ includeArchived: true })
    expect(listDepartmentsQuerySchema.parse({})).toEqual({
      includeArchived: false,
    })
  })

  it("rejects an includeArchived value that is not a boolean", () => {
    expect(
      listDepartmentsQuerySchema.safeParse({ includeArchived: "maybe" }).success
    ).toBe(false)
  })
})

describe("departmentIdParamSchema", () => {
  it("accepts a uuid", () => {
    const id = crypto.randomUUID()
    expect(departmentIdParamSchema.parse({ id })).toEqual({ id })
  })

  it("rejects non-uuid strings", () => {
    expect(
      departmentIdParamSchema.safeParse({ id: "not-a-uuid" }).success
    ).toBe(false)
  })
})

describe("departmentSlugParamSchema", () => {
  it("accepts a slug, lower-casing it", () => {
    expect(departmentSlugParamSchema.parse({ slug: "DevOps-Cloud" })).toEqual({
      slug: "devops-cloud",
    })
  })

  it("rejects invalid slugs", () => {
    expect(
      departmentSlugParamSchema.safeParse({ slug: "not a slug!" }).success
    ).toBe(false)
  })
})

import { describe, expect, it } from "vitest"

import {
  createComplaintCommentSchema,
  createComplaintSchema,
  listComplaintsQuerySchema,
  updateComplaintStatusSchema,
} from "./complaint"

describe("createComplaintSchema", () => {
  it("validates valid complaint inputs", () => {
    const valid = {
      title: "Broken AC in cafeteria",
      content: "The AC unit on the second floor is leaking water heavily.",
      visibility: "public" as const,
      isAnonymous: true,
      mediaUrls: ["https://example.com/photo.jpg"],
    }
    const result = createComplaintSchema.safeParse(valid)
    expect(result.success).toBe(true)
  })

  it("applies sensible defaults for visibility, anonymity, and mediaUrls", () => {
    const minimal = {
      content: "Printer on 3rd floor ran out of toner and paper.",
    }
    const result = createComplaintSchema.safeParse(minimal)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.visibility).toBe("public")
      expect(result.data.isAnonymous).toBe(false)
      expect(result.data.mediaUrls).toEqual([])
    }
  })

  it("rejects content that is too short", () => {
    const invalid = { content: "Help" }
    const result = createComplaintSchema.safeParse(invalid)
    expect(result.success).toBe(false)
  })
})

describe("updateComplaintStatusSchema", () => {
  it("accepts valid status transitions with optional notes", () => {
    expect(
      updateComplaintStatusSchema.safeParse({
        status: "in_progress",
        resolutionNote: "Technician called",
      }).success
    ).toBe(true)

    expect(
      updateComplaintStatusSchema.safeParse({
        status: "resolved",
      }).success
    ).toBe(true)
  })

  it("rejects invalid statuses", () => {
    expect(
      updateComplaintStatusSchema.safeParse({
        status: "invalid_status",
      }).success
    ).toBe(false)
  })
})

describe("createComplaintCommentSchema", () => {
  it("validates comment inputs", () => {
    expect(
      createComplaintCommentSchema.safeParse({
        content: "We are actively investigating this report.",
        isInternal: true,
        isAnonymous: false,
      }).success
    ).toBe(true)
  })

  it("rejects empty comment content", () => {
    expect(
      createComplaintCommentSchema.safeParse({
        content: "",
      }).success
    ).toBe(false)
  })
})

describe("listComplaintsQuerySchema", () => {
  it("parses query parameters with defaults", () => {
    const result = listComplaintsQuerySchema.safeParse({})
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.limit).toBe(50)
      expect(result.data.offset).toBe(0)
    }
  })
})

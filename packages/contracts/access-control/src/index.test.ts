import { describe, expect, it } from "vitest"

import {
  ACTIONS,
  GRANT_ALL,
  createRoleSchema,
  deleteRoleResponseSchema,
  meResponseSchema,
  publicManagerSummarySchema,
  rolePoliciesSchema,
  ruleSetSchema,
  rulesFromRows,
  scopesOf,
  updateRoleSchema,
} from "./index"

describe("ruleSetSchema", () => {
  it("accepts a known resource, action and predicate", () => {
    expect(
      ruleSetSchema.safeParse({ departments: { view: ["all"] } }).success
    ).toBe(true)
    expect(
      ruleSetSchema.safeParse({ employees: { create: ["all"] } }).success
    ).toBe(true)
  })

  it.each([
    ["an unknown resource", { payroll: { view: ["all"] } }],
    ["an action of another resource", { roles: { archive: ["all"] } }],
    ["an unknown action on employees", { employees: { suspend: ["all"] } }],
    ["a predicate the resource does not take", { roles: { view: ["own"] } }],
    ["an unknown predicate", { departments: { view: ["everyone"] } }],
    ["empty scopes", { departments: { view: [] } }],
  ])("rejects %s", (_, rules) => {
    expect(ruleSetSchema.safeParse(rules).success).toBe(false)
  })

  it("rejects a policies body without rules", () => {
    expect(rolePoliciesSchema.safeParse({}).success).toBe(false)
  })
})

describe("createRoleSchema & updateRoleSchema", () => {
  it.each([
    ["valid name", { name: "Finance Auditor" }],
    ["trims surrounding whitespace", { name: "  HR Specialist  " }],
    ["min boundary (2 chars)", { name: "QA" }],
    ["max boundary (80 chars)", { name: "A".repeat(80) }],
  ])("accepts %s", (_, payload) => {
    expect(createRoleSchema.safeParse(payload).success).toBe(true)
    expect(updateRoleSchema.safeParse(payload).success).toBe(true)
  })

  it.each([
    ["empty name", { name: "" }],
    ["whitespace only", { name: "   " }],
    ["too short (1 char)", { name: "A" }],
    ["too long (>80 chars)", { name: "A".repeat(81) }],
    ["extra property", { name: "Role", locked: true }],
  ])("rejects %s", (_, payload) => {
    expect(createRoleSchema.safeParse(payload).success).toBe(false)
    expect(updateRoleSchema.safeParse(payload).success).toBe(false)
  })
})

describe("deleteRoleResponseSchema", () => {
  it("validates successful deletion response", () => {
    expect(
      deleteRoleResponseSchema.safeParse({
        success: true,
        roleId: "00000000-0000-4000-8000-000000000001",
      }).success
    ).toBe(true)
  })

  it("rejects invalid roleId or missing success", () => {
    expect(
      deleteRoleResponseSchema.safeParse({
        success: false,
        roleId: "not-a-uuid",
      }).success
    ).toBe(false)
  })
})

describe("scopesOf", () => {
  it("returns the scopes of a granted action", () => {
    expect(
      scopesOf({ departments: { edit: ["all"] } }, "departments", "edit")
    ).toEqual(["all"])
  })

  it("returns no scopes for a missing resource or action", () => {
    expect(scopesOf({}, "roles", "view")).toEqual([])
    expect(
      scopesOf({ departments: { view: ["all"] } }, "departments", "edit")
    ).toEqual([])
  })
})

describe("GRANT_ALL", () => {
  it("grants every action of every resource with all", () => {
    expect(Object.keys(GRANT_ALL.departments ?? {})).toEqual([
      ...ACTIONS.departments,
    ])
    expect(Object.keys(GRANT_ALL.employees ?? {})).toEqual([
      ...ACTIONS.employees,
    ])
  })
})

describe("rulesFromRows", () => {
  it("builds a rule set from stored rows", () => {
    expect(
      rulesFromRows([
        { resource: "departments", action: "view", scopes: ["all"] },
        { resource: "departments", action: "edit", scopes: ["all"] },
        { resource: "roles", action: "view", scopes: ["all"] },
      ])
    ).toEqual({
      departments: { view: ["all"], edit: ["all"] },
      roles: { view: ["all"] },
    })
  })

  it("drops rows outside the vocabulary so a hand edit cannot widen a grant", () => {
    expect(
      rulesFromRows([
        { resource: "departments", action: "view", scopes: ["all"] },
        { resource: "payroll", action: "view", scopes: ["all"] },
        { resource: "departments", action: "claim", scopes: ["all"] },
        { resource: "roles", action: "edit", scopes: ["everyone"] },
        { resource: "roles", action: "view", scopes: [] },
        { resource: "departments", action: "edit", scopes: "all" },
      ])
    ).toEqual({ departments: { view: ["all"] } })
  })
})

describe("publicManagerSummarySchema & meResponseSchema", () => {
  const validManager = {
    id: "00000000-0000-4000-8000-000000000010",
    name: "Priya Nair",
    designation: "Engineering Manager",
    department: "Engineering",
    email: "priya@krew.test",
    phoneNumber: "+919876543210",
  }

  it("accepts strictly public manager fields and nullable designation/department", () => {
    expect(publicManagerSummarySchema.safeParse(validManager).success).toBe(
      true
    )
    expect(
      publicManagerSummarySchema.safeParse({
        ...validManager,
        designation: null,
        department: null,
      }).success
    ).toBe(true)
  })

  it.each([
    ["role", { ...validManager, role: "manager" }],
    [
      "roleId",
      { ...validManager, roleId: "00000000-0000-4000-8000-000000000003" },
    ],
    ["remark", { ...validManager, remark: "Internal note" }],
    ["archivedAt", { ...validManager, archivedAt: null }],
    ["emailVerified", { ...validManager, emailVerified: true }],
    ["phoneNumberVerified", { ...validManager, phoneNumberVerified: true }],
    ["createdAt", { ...validManager, createdAt: "2026-01-01T00:00:00.000Z" }],
  ])("rejects private/audit field %s via strictObject", (_, payload) => {
    expect(publicManagerSummarySchema.safeParse(payload).success).toBe(false)
  })

  it("validates meResponseSchema with populated manager or null", () => {
    const baseMe = {
      id: "00000000-0000-4000-8000-000000000001",
      name: "Asha Rao",
      email: "asha@krew.test",
      phoneNumber: "+919876543211",
      designationId: null,
      role: "employee",
      rules: {},
    }

    expect(
      meResponseSchema.safeParse({ ...baseMe, manager: null }).success
    ).toBe(true)
    expect(
      meResponseSchema.safeParse({ ...baseMe, manager: validManager }).success
    ).toBe(true)
    expect(meResponseSchema.safeParse(baseMe).success).toBe(false)
  })
})

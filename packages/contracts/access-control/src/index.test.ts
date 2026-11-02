import { describe, expect, it } from "vitest"
import {
  ACTIONS,
  GRANT_ALL,
  rolePoliciesSchema,
  ruleSetSchema,
  rulesFromRows,
  scopesOf,
} from "./index"

describe("ruleSetSchema", () => {
  it("accepts a known resource, action and predicate", () => {
    expect(
      ruleSetSchema.safeParse({ departments: { view: ["all"] } }).success
    ).toBe(true)
  })

  it.each([
    ["an unknown resource", { payroll: { view: ["all"] } }],
    ["an action of another resource", { roles: { archive: ["all"] } }],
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
    expect(GRANT_ALL).toEqual({
      departments: {
        view: ["all"],
        create: ["all"],
        edit: ["all"],
        archive: ["all"],
        transfer_members: ["all"],
      },
      roles: { view: ["all"], edit: ["all"] },
    })
    expect(Object.keys(GRANT_ALL.departments ?? {})).toEqual([
      ...ACTIONS.departments,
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

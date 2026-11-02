import { GRANT_ALL, type RuleSet } from "@krew/contracts-access-control"
import { PgDialect } from "drizzle-orm/pg-core"
import { describe, expect, it } from "vitest"
import type { Actor } from "./dtos/actor"
import { can, effectiveRules, where } from "./policy"

const role = { id: "00000000-0000-4000-8000-000000000009", name: "custom" }

const locked: Actor = { userId: "u-locked", role, locked: true }

const withRules = (rules: RuleSet): Actor => ({
  userId: "u-ruled",
  role,
  locked: false,
  rules,
})

const toSql = (query: ReturnType<typeof where>) =>
  new PgDialect().sqlToQuery(query).sql

const department = { id: "d-1" }

describe("can", () => {
  it("allows the locked role every action without any rule", () => {
    expect(can(locked, "departments", "archive")).toBe(true)
    expect(can(locked, "roles", "edit")).toBe(true)
    expect(can(locked, "departments", "edit", department)).toBe(true)
  })

  it("denies an action the role holds no rule for", () => {
    const actor = withRules({ departments: { view: ["all"] } })

    expect(can(actor, "departments", "create")).toBe(false)
    expect(can(actor, "roles", "view")).toBe(false)
  })

  it("allows the entry check when the role holds the rule", () => {
    expect(
      can(
        withRules({ departments: { create: ["all"] } }),
        "departments",
        "create"
      )
    ).toBe(true)
  })

  it("checks a record against view AND the action, so an action never reaches a row the role cannot see", () => {
    const editOnly = withRules({ departments: { edit: ["all"] } })
    const viewAndEdit = withRules({
      departments: { view: ["all"], edit: ["all"] },
    })

    expect(can(editOnly, "departments", "edit")).toBe(true)
    expect(can(editOnly, "departments", "edit", department)).toBe(false)
    expect(can(viewAndEdit, "departments", "edit", department)).toBe(true)
  })
})

describe("where", () => {
  it("is TRUE for a role granted all", () => {
    const actor = withRules({ departments: { view: ["all"] } })

    expect(toSql(where(actor, "departments", "view"))).toBe("true")
    expect(toSql(where(locked, "roles", "view"))).toBe("true")
  })

  it("is FALSE for a role without the rule, so a list returns nothing", () => {
    expect(toSql(where(withRules({}), "departments", "view"))).toBe("false")
  })
})

describe("effectiveRules", () => {
  it("answers every action as all for the locked role", () => {
    expect(effectiveRules(locked)).toEqual(GRANT_ALL)
  })

  it("answers the stored rules for any other role", () => {
    const rules: RuleSet = { roles: { view: ["all"] } }

    expect(effectiveRules(withRules(rules))).toBe(rules)
  })
})

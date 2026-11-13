import { describe, expect, it } from "vitest"

import { isDestructiveAlert, normalizeAlertActionVariant } from "./alert"

describe("normalizeAlertActionVariant", () => {
  it("defaults to fallback when undefined", () => {
    expect(normalizeAlertActionVariant(undefined)).toBe("primary")
    expect(normalizeAlertActionVariant(undefined, "secondary")).toBe(
      "secondary"
    )
  })

  it("normalizes 'danger' to 'destructive'", () => {
    expect(normalizeAlertActionVariant("danger")).toBe("destructive")
  })

  it("preserves valid variants", () => {
    expect(normalizeAlertActionVariant("primary")).toBe("primary")
    expect(normalizeAlertActionVariant("secondary")).toBe("secondary")
    expect(normalizeAlertActionVariant("destructive")).toBe("destructive")
    expect(normalizeAlertActionVariant("ghost")).toBe("ghost")
  })
})

describe("isDestructiveAlert", () => {
  it("returns false for empty or undefined actions", () => {
    expect(isDestructiveAlert()).toBe(false)
    expect(isDestructiveAlert([])).toBe(false)
  })

  it("returns true when any action is 'destructive' or 'danger'", () => {
    expect(
      isDestructiveAlert([{ variant: "secondary" }, { variant: "destructive" }])
    ).toBe(true)
    expect(
      isDestructiveAlert([{ variant: "secondary" }, { variant: "danger" }])
    ).toBe(true)
  })

  it("returns false when no action is destructive", () => {
    expect(
      isDestructiveAlert([{ variant: "secondary" }, { variant: "primary" }])
    ).toBe(false)
  })
})

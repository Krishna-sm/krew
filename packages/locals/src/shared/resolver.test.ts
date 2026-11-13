import { describe, expect, it } from "vitest"

import { interpolate, resolvePath } from "./resolver"

describe("resolvePath", () => {
  const dictionary = {
    simple: "Simple string",
    nested: {
      level1: {
        level2: {
          leaf: "Found leaf",
        },
      },
    },
    arrayField: ["item1", "item2"],
    nullValue: null,
    numberField: 42,
  }

  it("resolves top-level keys", () => {
    expect(resolvePath(dictionary, ["simple"])).toBe("Simple string")
  })

  it("resolves deeply nested paths", () => {
    expect(
      resolvePath(dictionary, ["nested", "level1", "level2", "leaf"])
    ).toBe("Found leaf")
  })

  it("returns undefined for non-existent root or leaf keys", () => {
    expect(resolvePath(dictionary, ["nonexistent"])).toBeUndefined()
    expect(resolvePath(dictionary, ["nested", "missing"])).toBeUndefined()
    expect(
      resolvePath(dictionary, ["nested", "level1", "level2", "missingLeaf"])
    ).toBeUndefined()
  })

  it("returns undefined when attempting to traverse null or primitives", () => {
    expect(resolvePath(dictionary, ["nullValue", "sub"])).toBeUndefined()
    expect(resolvePath(dictionary, ["numberField", "sub"])).toBeUndefined()
    expect(resolvePath(dictionary, ["simple", "sub"])).toBeUndefined()
  })

  it("returns the root object for an empty path array", () => {
    expect(resolvePath(dictionary, [])).toBe(dictionary)
  })
})

describe("interpolate", () => {
  it("interpolates single curly braces {param}", () => {
    expect(interpolate("Hello {name}!", { name: "Aman" })).toBe("Hello Aman!")
  })

  it("interpolates double curly braces {{param}}", () => {
    expect(
      interpolate("OTP sent to {{phone}}", { phone: "+919876543210" })
    ).toBe("OTP sent to +919876543210")
  })

  it("interpolates multiple mixed parameters", () => {
    const template =
      "{greeting}, {{user}}! You have {count} notifications in {{app}}."
    const result = interpolate(template, {
      greeting: "Welcome",
      user: "Siddharth",
      count: 5,
      app: "Krew",
    })
    expect(result).toBe("Welcome, Siddharth! You have 5 notifications in Krew.")
  })

  it("handles numeric parameters including zero", () => {
    expect(interpolate("Time remaining: {{seconds}}s", { seconds: 0 })).toBe(
      "Time remaining: 0s"
    )
    expect(interpolate("Score: {val}", { val: -10.5 })).toBe("Score: -10.5")
  })

  it("handles empty string parameter values without leaving placeholders", () => {
    expect(interpolate("Prefix: '{{prefix}}'", { prefix: "" })).toBe(
      "Prefix: ''"
    )
  })

  it("leaves unmatched placeholders untouched", () => {
    expect(
      interpolate("Hello {{name}}, code: {{code}}", { name: "Rahul" })
    ).toBe("Hello Rahul, code: {{code}}")
  })

  it("returns original template if params are undefined or null", () => {
    expect(interpolate("Static text")).toBe("Static text")
    expect(interpolate("Static {{param}}", undefined)).toBe("Static {{param}}")
  })
})

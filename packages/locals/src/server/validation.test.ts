import { describe, expect, it } from "vitest"

import {
  resolveRequestLocale,
  validateInterpolationParams,
  validateKey,
} from "./validation"

describe("validateKey", () => {
  const resources = {
    auth: {
      title: "Welcome",
      actions: {
        sendOtp: "Send",
        nested: {
          deep: "Deep value",
        },
      },
      nonString: 123,
    },
  }

  it("validates present keys at any depth", () => {
    expect(validateKey("auth.title", resources)).toEqual({
      valid: true,
      namespace: "auth",
    })
    expect(validateKey("auth.actions.sendOtp", resources)).toEqual({
      valid: true,
      namespace: "auth",
    })
    expect(validateKey("auth.actions.nested.deep", resources)).toEqual({
      valid: true,
      namespace: "auth",
    })
  })

  it("fails for unsupported namespace", () => {
    const res = validateKey("billing.invoices", resources)
    expect(res.valid).toBe(false)
    expect(res.error).toBe(
      'Invalid namespace "billing" in key "billing.invoices"'
    )
  })

  it("fails when namespace is supported but not loaded in resources", () => {
    const res = validateKey("common.actions.save", resources)
    expect(res.valid).toBe(false)
    expect(res.namespace).toBe("common")
    expect(res.error).toBe('Namespace "common" is not loaded')
  })

  it("fails when key does not exist or resolves to a non-string", () => {
    expect(validateKey("auth.missing", resources).valid).toBe(false)
    expect(validateKey("auth.actions", resources).valid).toBe(false)
    expect(validateKey("auth.nonString", resources).valid).toBe(false)
  })
})

describe("validateInterpolationParams", () => {
  it("validates when all parameters are provided", () => {
    const res = validateInterpolationParams(
      "Welcome {{name}}, code is {code}",
      {
        name: "Rohit",
        code: 9988,
      }
    )
    expect(res.valid).toBe(true)
    expect(res.missingParams).toEqual([])
  })

  it("identifies missing required parameters", () => {
    const res = validateInterpolationParams(
      "Hello {{user}}, project {{project}} in {{org}}",
      { user: "Aman" }
    )
    expect(res.valid).toBe(false)
    expect(res.missingParams).toEqual(["project", "org"])
  })

  it("passes when template has no parameters and params is undefined", () => {
    expect(validateInterpolationParams("Plain message")).toEqual({
      valid: true,
      missingParams: [],
    })
  })
})

describe("resolveRequestLocale", () => {
  it("prioritizes valid custom header", () => {
    expect(resolveRequestLocale("hi", "en-US,en;q=0.9")).toBe("hi")
    expect(resolveRequestLocale("en", "hi;q=1.0")).toBe("en")
  })

  it("falls back to accept-language when custom header is invalid or undefined", () => {
    expect(resolveRequestLocale("de", "hi;q=0.9,en;q=0.8")).toBe("hi")
    expect(resolveRequestLocale(undefined, "hi-IN,hi;q=0.9")).toBe("hi")
    expect(resolveRequestLocale(undefined, "en-US,en;q=0.9")).toBe("en")
  })

  it("falls back to defaultLocale when neither header contains a supported locale", () => {
    expect(resolveRequestLocale(undefined, "fr-FR,fr;q=0.9,ja;q=0.8")).toBe(
      "en"
    )
    expect(resolveRequestLocale(undefined, undefined)).toBe("en")
    expect(resolveRequestLocale("", "")).toBe("en")
  })
})

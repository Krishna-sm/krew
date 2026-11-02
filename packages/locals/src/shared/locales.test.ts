import { describe, expect, it } from "vitest"
import { loaders } from "./loaders"
import { defaultLocale, isSupportedLocale, locales } from "./locales"
import { isSupportedNamespace, namespaces } from "./namespaces"

describe("locales", () => {
  it("defines supported locales array", () => {
    expect(locales).toEqual(["en", "hi"])
  })

  it("sets defaultLocale as the first locale in the array", () => {
    expect(defaultLocale).toBe(locales[0])
    expect(defaultLocale).toBe("en")
  })

  it("validates supported locales with isSupportedLocale", () => {
    expect(isSupportedLocale("en")).toBe(true)
    expect(isSupportedLocale("hi")).toBe(true)

    expect(isSupportedLocale("fr")).toBe(false)
    expect(isSupportedLocale("es")).toBe(false)
    expect(isSupportedLocale("")).toBe(false)
    expect(isSupportedLocale(null)).toBe(false)
    expect(isSupportedLocale(undefined)).toBe(false)
    expect(isSupportedLocale(123)).toBe(false)
    expect(isSupportedLocale({})).toBe(false)
  })
})

describe("namespaces", () => {
  it("defines standard feature namespaces", () => {
    expect(namespaces).toEqual(["common", "auth", "department", "punch"])
  })

  it("validates namespaces with isSupportedNamespace", () => {
    for (const ns of namespaces) {
      expect(isSupportedNamespace(ns)).toBe(true)
    }

    expect(isSupportedNamespace("unknown")).toBe(false)
    expect(isSupportedNamespace("leads")).toBe(false)
    expect(isSupportedNamespace("dashboard")).toBe(false)
    expect(isSupportedNamespace("")).toBe(false)
    expect(isSupportedNamespace(null)).toBe(false)
    expect(isSupportedNamespace(undefined)).toBe(false)
    expect(isSupportedNamespace(42)).toBe(false)
  })
})

describe("loaders", () => {
  it("has loader functions for all locales and namespaces", () => {
    for (const locale of locales) {
      for (const ns of namespaces) {
        expect(typeof loaders[locale][ns]).toBe("function")
      }
    }
  })

  it("resolves valid translation modules for every loader", async () => {
    for (const locale of locales) {
      for (const ns of namespaces) {
        const mod = await loaders[locale][ns]()
        const data = "default" in mod ? mod.default : mod
        expect(data).toBeDefined()
        expect(typeof data).toBe("object")
        expect(Object.keys(data).length).toBeGreaterThan(0)
      }
    }
  })
})

import { beforeEach, describe, expect, it } from "vitest"
import { ResourceCache, globalResourceCache } from "./cache"

describe("ResourceCache", () => {
  let cache: ResourceCache

  beforeEach(() => {
    cache = new ResourceCache()
  })

  it("stores and retrieves resources by locale and namespace", () => {
    const enCommon = { save: "Save" }
    const hiCommon = { save: "सहेजें" }

    cache.set("en", "common", enCommon)
    cache.set("hi", "common", hiCommon)

    expect(cache.has("en", "common")).toBe(true)
    expect(cache.has("hi", "common")).toBe(true)
    expect(cache.has("en", "auth")).toBe(false)

    expect(cache.get("en", "common")).toEqual(enCommon)
    expect(cache.get("hi", "common")).toEqual(hiCommon)
    expect(cache.get("en", "auth")).toBeUndefined()
  })

  it("isolates different namespaces within the same locale", () => {
    cache.set("en", "common", { title: "Common" })
    cache.set("en", "auth", { title: "Auth" })

    expect(cache.get("en", "common")).toEqual({ title: "Common" })
    expect(cache.get("en", "auth")).toEqual({ title: "Auth" })
  })

  it("tracks and cleans in-flight promises on resolution", async () => {
    let resolveFn!: (value: Record<string, unknown>) => void
    const pendingPromise = new Promise<Record<string, unknown>>((resolve) => {
      resolveFn = resolve
    })

    cache.setInFlight("en", "common", pendingPromise)
    expect(cache.getInFlight("en", "common")).toBe(pendingPromise)

    resolveFn({ loaded: true })
    await pendingPromise

    expect(cache.getInFlight("en", "common")).toBeUndefined()
  })

  it("cleans in-flight promises even on rejection", async () => {
    let rejectFn!: (reason: Error) => void
    const failingPromise = new Promise<Record<string, unknown>>((_, reject) => {
      rejectFn = reject
    })
    failingPromise.catch(() => {})

    cache.setInFlight("en", "auth", failingPromise)
    expect(cache.getInFlight("en", "auth")).toBe(failingPromise)

    rejectFn(new Error("Network failed"))
    await failingPromise.catch(() => {})

    expect(cache.getInFlight("en", "auth")).toBeUndefined()
  })

  it("clears all stored resources and in-flight references", () => {
    cache.set("en", "common", { test: 1 })
    cache.setInFlight("en", "auth", Promise.resolve({ test: 2 }))

    cache.clear()

    expect(cache.has("en", "common")).toBe(false)
    expect(cache.getInFlight("en", "auth")).toBeUndefined()
  })

  it("provides globalResourceCache instance", () => {
    expect(globalResourceCache).toBeInstanceOf(ResourceCache)
  })
})

import { beforeEach, describe, expect, it } from "vitest"

import { globalResourceCache } from "./cache"
import { loadNamespace, preloadNamespaces } from "./loader"
import type { Locale } from "./locales"
import type { Namespace } from "./namespaces"

describe("loader", () => {
  beforeEach(() => {
    globalResourceCache.clear()
  })

  it("loads a namespace JSON and writes to cache", async () => {
    const data = await loadNamespace("en", "common")

    expect(data).toBeDefined()
    expect(data.actions).toBeDefined()
    expect(globalResourceCache.has("en", "common")).toBe(true)
    expect(globalResourceCache.get("en", "common")).toBe(data)
  })

  it("serves subsequent loads directly from cache", async () => {
    const first = await loadNamespace("hi", "auth")
    const second = await loadNamespace("hi", "auth")

    expect(first).toBe(second)
  })

  it("de-duplicates simultaneous loads using in-flight promise", async () => {
    const promise1 = loadNamespace("en", "auth")
    const promise2 = loadNamespace("en", "auth")

    expect(promise1).toBe(promise2)

    const [res1, res2] = await Promise.all([promise1, promise2])
    expect(res1).toBe(res2)
  })

  it("throws error when loader is not found for invalid locale or namespace", async () => {
    await expect(
      loadNamespace("unknown" as Locale, "common")
    ).rejects.toThrowError('[locals] Loader not found for "unknown:common"')

    await expect(
      loadNamespace("en", "invalid_ns" as Namespace)
    ).rejects.toThrowError('[locals] Loader not found for "en:invalid_ns"')
  })

  it("preloads multiple namespaces concurrently", async () => {
    const namespaces = ["common", "auth"] as const
    const result = await preloadNamespaces("hi", namespaces)

    expect(result.common).toBeDefined()
    expect(result.auth).toBeDefined()

    expect(globalResourceCache.has("hi", "common")).toBe(true)
    expect(globalResourceCache.has("hi", "auth")).toBe(true)
  })
})

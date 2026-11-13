import { beforeEach, describe, expect, it, vi } from "vitest"

import { StorageKey, storage, useStorage } from "@/hooks/use-storage"
import { runHook } from "@/test/run-hook"

const mockStorageMap = new Map<string, string>()

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn((key: string) =>
      Promise.resolve(mockStorageMap.get(key) ?? null)
    ),
    setItem: vi.fn((key: string, value: string) => {
      mockStorageMap.set(key, value)
      return Promise.resolve()
    }),
    removeItem: vi.fn((key: string) => {
      mockStorageMap.delete(key)
      return Promise.resolve()
    }),
    clear: vi.fn(() => {
      mockStorageMap.clear()
      return Promise.resolve()
    }),
  },
}))

describe("useStorage & storage utility", () => {
  beforeEach(async () => {
    mockStorageMap.clear()
    vi.clearAllMocks()
  })

  it("returns stable storage instance from hook", () => {
    const { result: s1 } = runHook(() => useStorage())
    const { result: s2 } = runHook(() => useStorage())
    expect(s1).toBe(storage)
    expect(s2).toBe(storage)
  })

  it("sets and gets boolean values correctly", async () => {
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBeNull()

    await storage.set(StorageKey.ONBOARDING_COMPLETED, true)
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBe(true)

    await storage.set(StorageKey.ONBOARDING_COMPLETED, false)
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBe(false)
  })

  it("returns default value when key is absent", async () => {
    const result = await storage.get(StorageKey.ONBOARDING_COMPLETED, false)
    expect(result).toBe(false)
  })

  it("handles string values for theme preference", async () => {
    await storage.set(StorageKey.THEME_PREFERENCE, "dark")
    expect(await storage.get(StorageKey.THEME_PREFERENCE)).toBe("dark")
  })

  it("removes a specific key with storage.remove()", async () => {
    await storage.set(StorageKey.ONBOARDING_COMPLETED, true)
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBe(true)

    await storage.remove(StorageKey.ONBOARDING_COMPLETED)
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBeNull()
  })

  it("clears all keys with deleteAll() and flush()", async () => {
    await storage.set(StorageKey.ONBOARDING_COMPLETED, true)
    await storage.set(StorageKey.THEME_PREFERENCE, "light")

    await storage.deleteAll()
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBeNull()
    expect(await storage.get(StorageKey.THEME_PREFERENCE)).toBeNull()

    await storage.set(StorageKey.ONBOARDING_COMPLETED, true)
    await storage.flush()
    expect(await storage.get(StorageKey.ONBOARDING_COMPLETED)).toBeNull()
  })
})

import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  hasCompletedOnboarding,
  resetOnboarding,
  setCompletedOnboarding,
} from "./storage"

vi.mock("@react-native-async-storage/async-storage", () => {
  const map = new Map<string, string>()
  return {
    default: {
      getItem: vi.fn((key: string) => Promise.resolve(map.get(key) ?? null)),
      setItem: vi.fn((key: string, val: string) => {
        map.set(key, val)
        return Promise.resolve()
      }),
      removeItem: vi.fn((key: string) => {
        map.delete(key)
        return Promise.resolve()
      }),
      clear: vi.fn(() => {
        map.clear()
        return Promise.resolve()
      }),
    },
  }
})

describe("onboarding storage", () => {
  beforeEach(async () => {
    await resetOnboarding()
  })

  it("returns false initially when no value is stored", async () => {
    expect(await hasCompletedOnboarding()).toBe(false)
  })

  it("sets and gets completed onboarding flag", async () => {
    await setCompletedOnboarding(true)
    expect(await hasCompletedOnboarding()).toBe(true)
  })

  it("can reset onboarding", async () => {
    await setCompletedOnboarding(true)
    await resetOnboarding()
    expect(await hasCompletedOnboarding()).toBe(false)
  })
})

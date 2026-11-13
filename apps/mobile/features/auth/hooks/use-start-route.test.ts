import { beforeEach, describe, expect, it, vi } from "vitest"

import { runHook } from "@/test/run-hook"

import { useStartRoute } from "./use-start-route"

const mocks = vi.hoisted(() => ({
  session: { data: null as unknown, isPending: true },
  storageGet: vi.fn(),
}))

vi.mock("@/lib/auth-client", () => ({
  authClient: { useSession: () => mocks.session },
}))

vi.mock("@/hooks/use-storage", () => ({
  StorageKey: { ONBOARDING_COMPLETED: "krew.onboarding-completed" },
  storage: { get: mocks.storageGet },
}))

describe("useStartRoute", () => {
  beforeEach(() => {
    mocks.storageGet.mockReset().mockResolvedValue(true)
  })

  it("routes to home from the stored session without waiting for the server or the onboarding flag", () => {
    mocks.session = { data: { user: { id: "u1" } }, isPending: true }

    expect(runHook(() => useStartRoute()).result).toBe("/(main)/home")
  })

  it("waits on the splash while nothing is known", () => {
    mocks.session = { data: null, isPending: true }

    expect(runHook(() => useStartRoute()).result).toBeNull()
  })

  it("reads the onboarding flag, defaulting to not onboarded", async () => {
    mocks.session = { data: null, isPending: false }
    const { setters } = runHook(() => useStartRoute())

    expect(mocks.storageGet).toHaveBeenCalledWith(
      "krew.onboarding-completed",
      false
    )
    await vi.waitFor(() => expect(setters[0]).toHaveBeenCalledWith(true))
  })
})

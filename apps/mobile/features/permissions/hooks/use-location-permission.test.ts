import { beforeEach, describe, expect, it, vi } from "vitest"

import { runHook } from "@/test/run-hook"

import { useLocationPermission } from "./use-location-permission"

const appState = vi.hoisted(() => ({
  listener: null as ((state: string) => void) | null,
  remove: vi.fn(),
}))

const getStatus = vi.hoisted(() => vi.fn())

vi.mock("react-native", () => ({
  AppState: {
    addEventListener: (_: string, listener: (state: string) => void) => {
      appState.listener = listener
      return { remove: appState.remove }
    },
  },
}))

vi.mock("../location-permission", () => ({
  locationPermission: { getStatus },
}))

describe("useLocationPermission", () => {
  beforeEach(() => {
    getStatus.mockReset().mockResolvedValue("granted")
    appState.listener = null
    appState.remove.mockReset()
  })

  it("reads the status on mount", () => {
    runHook(() => useLocationPermission())
    expect(getStatus).toHaveBeenCalledTimes(1)
  })

  it("re-reads the status when the app returns to the foreground", () => {
    runHook(() => useLocationPermission())
    appState.listener?.("background")
    expect(getStatus).toHaveBeenCalledTimes(1)
    appState.listener?.("active")
    expect(getStatus).toHaveBeenCalledTimes(2)
  })

  it("publishes the fresh status from refresh", async () => {
    getStatus.mockResolvedValue("blocked")
    const { result, setters } = runHook(() => useLocationPermission())
    await expect(result.refresh()).resolves.toBe("blocked")
    expect(setters[0]).toHaveBeenCalledWith("blocked")
  })

  it("stops listening on unmount", () => {
    const { unmount } = runHook(() => useLocationPermission())
    unmount()
    expect(appState.remove).toHaveBeenCalledTimes(1)
  })
})

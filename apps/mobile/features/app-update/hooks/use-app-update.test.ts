import { beforeEach, describe, expect, it, vi } from "vitest"

import { runHook } from "@/test/run-hook"

import { appReleaseApi } from "../api/app-release-api"
import { useAppUpdate } from "./use-app-update"

const mocks = vi.hoisted(() => ({
  useQuery: vi.fn(),
  refetchQueries: vi.fn(),
  storageGet: vi.fn(),
  appState: {
    listener: null as ((state: string) => void) | null,
    remove: vi.fn(),
  },
}))

vi.mock("@tanstack/react-query", () => ({
  useQuery: mocks.useQuery,
  useQueryClient: () => ({ refetchQueries: mocks.refetchQueries }),
}))

vi.mock("@/hooks/use-storage", () => ({
  StorageKey: { DISMISSED_UPDATE_BUILD: "krew.dismissed-update-build" },
  storage: { get: mocks.storageGet, set: vi.fn() },
}))

vi.mock("../api/app-release-api", () => ({
  appReleaseApi: { latestRelease: vi.fn() },
}))

vi.mock("react-native", () => ({
  AppState: {
    addEventListener: (_: string, listener: (state: string) => void) => {
      mocks.appState.listener = listener
      return { remove: mocks.appState.remove }
    },
  },
}))

describe("useAppUpdate", () => {
  beforeEach(() => {
    mocks.useQuery.mockReset().mockReturnValue({ data: undefined })
    mocks.refetchQueries.mockReset()
    mocks.storageGet.mockReset().mockResolvedValue(42)
    mocks.appState.listener = null
    mocks.appState.remove.mockReset()
  })

  it("asks for the platform's latest release only when enabled, without retries", () => {
    runHook(() => useAppUpdate("android", false))

    expect(mocks.useQuery).toHaveBeenCalledWith(
      expect.objectContaining({
        queryKey: ["app-releases", "latest", "android"],
        enabled: false,
        retry: false,
      })
    )
  })

  it("forwards AbortSignal from queryFn to appReleaseApi.latestRelease", async () => {
    runHook(() => useAppUpdate("android", true))

    const options = mocks.useQuery.mock.calls[0]?.[0] as {
      queryFn: (ctx: { signal: AbortSignal }) => Promise<unknown>
    }
    const controller = new AbortController()
    await options.queryFn({ signal: controller.signal })

    expect(appReleaseApi.latestRelease).toHaveBeenCalledWith("android", {
      signal: controller.signal,
    })
  })

  it("shows nothing until the dismissed build is read", () => {
    mocks.useQuery.mockReturnValue({
      data: {
        release: {
          version: "1.3.0",
          buildNumber: 43,
          updateUrl: "https://appdistribution.firebase.google.com/x",
        },
      },
    })

    const { result } = runHook(() => useAppUpdate("android", true))

    expect(result.update).toBeNull()
  })

  it("reads the dismissed build on mount", async () => {
    const { setters } = runHook(() => useAppUpdate("android", true))

    await vi.waitFor(() =>
      expect(setters[0]).toHaveBeenCalledWith({ loaded: true, build: 42 })
    )
  })

  it("refetches a stale release when the app returns to the foreground", () => {
    runHook(() => useAppUpdate("android", true))

    mocks.appState.listener?.("background")
    expect(mocks.refetchQueries).not.toHaveBeenCalled()
    mocks.appState.listener?.("active")
    expect(mocks.refetchQueries).toHaveBeenCalledWith({
      queryKey: ["app-releases", "latest", "android"],
      stale: true,
    })
  })

  it("does not listen for the foreground when disabled", () => {
    runHook(() => useAppUpdate("android", false))

    expect(mocks.appState.listener).toBeNull()
  })

  it("stops listening on unmount", () => {
    const { unmount } = runHook(() => useAppUpdate("android", true))

    unmount()
    expect(mocks.appState.remove).toHaveBeenCalledTimes(1)
  })
})

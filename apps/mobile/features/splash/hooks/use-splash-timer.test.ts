import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { runHook } from "../../../test/run-hook"
import { SPLASH_DURATION_MS, useSplashTimer } from "./use-splash-timer"

describe("useSplashTimer", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("finishes after 2 seconds by default", () => {
    const onFinish = vi.fn()
    runHook(() => useSplashTimer({ onFinish }))

    vi.advanceTimersByTime(SPLASH_DURATION_MS - 1)
    expect(onFinish).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(SPLASH_DURATION_MS).toBe(2000)
  })

  it("respects a custom duration", () => {
    const onFinish = vi.fn()
    runHook(() => useSplashTimer({ onFinish, durationMs: 500 }))

    vi.advanceTimersByTime(500)
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it("never finishes after unmounting", () => {
    const onFinish = vi.fn()
    const { unmount } = runHook(() => useSplashTimer({ onFinish }))

    unmount()
    vi.advanceTimersByTime(SPLASH_DURATION_MS * 2)
    expect(onFinish).not.toHaveBeenCalled()
  })
})

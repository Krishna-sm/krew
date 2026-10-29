import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { runHook } from "../../../test/run-hook"
import { formatCountdownTime, useResendCountdown } from "./use-resend-countdown"

describe("formatCountdownTime", () => {
  it("formats minutes and seconds with leading zeros", () => {
    expect(formatCountdownTime(120)).toBe("02:00")
    expect(formatCountdownTime(119)).toBe("01:59")
    expect(formatCountdownTime(65)).toBe("01:05")
    expect(formatCountdownTime(10)).toBe("00:10")
    expect(formatCountdownTime(5)).toBe("00:05")
    expect(formatCountdownTime(0)).toBe("00:00")
  })

  it("handles negative numbers safely as 00:00", () => {
    expect(formatCountdownTime(-5)).toBe("00:00")
  })
})

describe("useResendCountdown", () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it("initializes with default 120 seconds and formatted time", () => {
    const { result } = runHook(() => useResendCountdown())
    expect(result.secondsLeft).toBe(120)
    expect(result.formattedTime).toBe("02:00")
    expect(result.isExpired).toBe(false)
  })

  it("initializes with custom seconds", () => {
    const { result } = runHook(() => useResendCountdown(30))
    expect(result.secondsLeft).toBe(30)
    expect(result.formattedTime).toBe("00:30")
    expect(result.isExpired).toBe(false)
  })

  it("cleans up timer on unmount", () => {
    const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval")
    const { unmount } = runHook(() => useResendCountdown(60))

    unmount()
    expect(clearIntervalSpy).toHaveBeenCalled()
  })
})

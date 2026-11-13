import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  closeNetworkAlert,
  getNetworkAlertState,
  openNetworkAlert,
  reportNetworkError,
} from "./network-alert-store"
import { setMockIsOnline } from "./network-state"

describe("networkAlertStore", () => {
  beforeEach(() => {
    closeNetworkAlert()
    setMockIsOnline(null)
  })

  it("opens the alert and stores retry callback", () => {
    const onRetry = vi.fn()
    openNetworkAlert({ onRetry })

    const state = getNetworkAlertState()
    expect(state.open).toBe(true)
    expect(state.onRetry).toBe(onRetry)
  })

  it("keeps only one alert at a time even if called multiple times", () => {
    const retry1 = vi.fn()
    const retry2 = vi.fn()

    openNetworkAlert({ onRetry: retry1 })
    openNetworkAlert({ onRetry: retry2 })

    const state = getNetworkAlertState()
    expect(state.open).toBe(true)
    expect(state.onRetry).toBe(retry2)
  })

  it("closes the alert and clears stored retry", () => {
    openNetworkAlert({ onRetry: vi.fn() })
    closeNetworkAlert()

    const state = getNetworkAlertState()
    expect(state.open).toBe(false)
    expect(state.onRetry).toBeUndefined()
  })

  it("reportNetworkError opens alert for network errors", () => {
    setMockIsOnline(false) // offline
    const handled = reportNetworkError(new Error("FAILED_CALL"))
    expect(handled).toBe(true)
    expect(getNetworkAlertState().open).toBe(true)
  })

  it("reportNetworkError does not open alert for non-network errors while online", () => {
    setMockIsOnline(true) // online
    const handled = reportNetworkError(new Error("WRONG_OTP"))
    expect(handled).toBe(false)
    expect(getNetworkAlertState().open).toBe(false)
  })
})

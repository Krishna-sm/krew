import { describe, expect, it } from "vitest"

import { deriveIsOnline } from "../network-state"

describe("useNetworkStatus - status mapping", () => {
  it("maps no connection to offline (isConnected === false)", () => {
    const isOnline = deriveIsOnline({
      isConnected: false,
      isInternetReachable: false,
    })
    expect(isOnline).toBe(false)

    // Even if isInternetReachable is true, isConnected: false means offline
    expect(
      deriveIsOnline({ isConnected: false, isInternetReachable: true })
    ).toBe(false)
  })

  it("treats connected as online even if reachability is pending or lagging", () => {
    const isOnline = deriveIsOnline({
      isConnected: true,
      isInternetReachable: false,
    })
    expect(isOnline).toBe(true)
  })

  it("maps connected and reachable to online (isConnected === true, isInternetReachable === true)", () => {
    const isOnline = deriveIsOnline({
      isConnected: true,
      isInternetReachable: true,
    })
    expect(isOnline).toBe(true)
  })

  it("treats connected with pending reachability as online", () => {
    const isOnline = deriveIsOnline({
      isConnected: true,
      isInternetReachable: null,
    })
    expect(isOnline).toBe(true)
  })
})

import { describe, expect, it, vi } from "vitest"

import {
  CLOSED_GATE,
  type LocationAccess,
  nextLocationGate,
  toLocationPermissionStatus,
} from "./location-permission-status"

const access = (overrides: Partial<LocationAccess>): LocationAccess => ({
  servicesEnabled: true,
  permission: "granted",
  canAskAgain: true,
  ...overrides,
})

describe("toLocationPermissionStatus", () => {
  it.each([
    [access({}), "granted"],
    [access({ permission: "undetermined" }), "undetermined"],
    [access({ permission: "denied", canAskAgain: true }), "denied"],
    [access({ permission: "denied", canAskAgain: false }), "blocked"],
    [access({ servicesEnabled: false }), "services-off"],
    [
      access({ servicesEnabled: false, permission: "undetermined" }),
      "services-off",
    ],
  ] as const)("maps %o to %s", (input, expected) => {
    expect(toLocationPermissionStatus(input)).toBe(expected)
  })
})

describe("nextLocationGate", () => {
  it("opens the sheet with the action pending when permission is missing", () => {
    const onGranted = vi.fn()
    const { state, run } = nextLocationGate(CLOSED_GATE, {
      type: "missing",
      onGranted,
    })
    expect(state).toEqual({ sheet: "open", pending: onGranted })
    expect(run).toBeNull()
  })

  it("closes and hands back the pending action once granted", () => {
    const onGranted = vi.fn()
    const { state, run } = nextLocationGate(
      { sheet: "open", pending: onGranted },
      { type: "status", status: "granted" }
    )
    expect(state).toBe(CLOSED_GATE)
    expect(run).toBe(onGranted)
  })

  it("runs the pending action once when the prompt and the foreground refresh both report granted", () => {
    const onGranted = vi.fn()
    const granted = { type: "status", status: "granted" } as const
    const first = nextLocationGate(
      { sheet: "open", pending: onGranted },
      granted
    )
    const second = nextLocationGate(first.state, granted)
    expect(first.run).toBe(onGranted)
    expect(second.run).toBeNull()
  })

  it("keeps the sheet open while the status is still missing", () => {
    const open = { sheet: "open", pending: vi.fn() } as const
    for (const status of [
      "undetermined",
      "denied",
      "blocked",
      "services-off",
    ] as const) {
      const { state, run } = nextLocationGate(open, { type: "status", status })
      expect(state).toBe(open)
      expect(run).toBeNull()
    }
  })

  it("drops the pending action on dismiss", () => {
    const { state, run } = nextLocationGate(
      { sheet: "open", pending: vi.fn() },
      { type: "dismiss" }
    )
    expect(state).toBe(CLOSED_GATE)
    expect(run).toBeNull()
    expect(
      nextLocationGate(state, { type: "status", status: "granted" }).run
    ).toBeNull()
  })
})

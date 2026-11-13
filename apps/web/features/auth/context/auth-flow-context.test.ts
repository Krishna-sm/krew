import { describe, expect, it } from "vitest"

import { parseStoredPendingOtp } from "./auth-flow-context"

describe("parseStoredPendingOtp", () => {
  it("returns null on null or empty input", () => {
    expect(parseStoredPendingOtp(null)).toBeNull()
    expect(parseStoredPendingOtp("")).toBeNull()
  })

  it("returns null on invalid JSON", () => {
    expect(parseStoredPendingOtp("{invalid-json")).toBeNull()
  })

  it("returns null when required fields are missing or wrong type", () => {
    expect(parseStoredPendingOtp(JSON.stringify({}))).toBeNull()
    expect(
      parseStoredPendingOtp(
        JSON.stringify({ phone: { phone: "9876543210", country: "IN" } })
      )
    ).toBeNull()
    expect(
      parseStoredPendingOtp(
        JSON.stringify({
          phone: { phone: "9876543210" },
          e164: "+919876543210",
        })
      )
    ).toBeNull()
  })

  it("successfully parses valid stored state without sentAt", () => {
    const valid = {
      phone: { phone: "9876543210", country: "IN" },
      e164: "+919876543210",
    }
    expect(parseStoredPendingOtp(JSON.stringify(valid))).toEqual(valid)
  })
})

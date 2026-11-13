import { describe, expect, it } from "vitest"

import { createAuthGateway, type PhoneOtpApi } from "./auth-gateway"

const PHONE = "+919876543210"

function respondingWith(
  outcome: { status: number; code?: string } | null | Error
): PhoneOtpApi {
  const respond = async () => {
    if (outcome instanceof Error) throw outcome
    return { error: outcome }
  }
  return { sendOtp: respond, verify: respond }
}

describe("createAuthGateway.sendCode", () => {
  it.each([
    [null, "sent"],
    [{ status: 400, code: "NO_ACCOUNT_FOR_PHONE" }, "sent"],
    [{ status: 429 }, "rate-limited"],
    [{ status: 500, code: "UNEXPECTED_ERROR" }, "unavailable"],
    [new TypeError("Failed to fetch"), "unavailable"],
  ] as const)("maps %j to %s", async (outcome, expected) => {
    const gateway = createAuthGateway(respondingWith(outcome))
    await expect(gateway.sendCode(PHONE)).resolves.toBe(expected)
  })

  it("sends the E.164 number it was given", async () => {
    const sent: string[] = []
    const gateway = createAuthGateway({
      sendOtp: async ({ phoneNumber }) => {
        sent.push(phoneNumber)
        return { error: null }
      },
      verify: async () => ({ error: null }),
    })
    await gateway.sendCode(PHONE)
    expect(sent).toEqual([PHONE])
  })

  it("lets an unknown failure reach the caller", async () => {
    const gateway = createAuthGateway(respondingWith(new RangeError("bug")))
    await expect(gateway.sendCode(PHONE)).rejects.toThrow("bug")
  })
})

describe("createAuthGateway.verifyCode", () => {
  it.each([
    [null, "verified"],
    [{ status: 400, code: "INVALID_OTP" }, "invalid-code"],
    [{ status: 400, code: "OTP_EXPIRED" }, "invalid-code"],
    [{ status: 400, code: "OTP_NOT_FOUND" }, "invalid-code"],
    [{ status: 400, code: "NO_ACCOUNT_FOR_PHONE" }, "invalid-code"],
    [{ status: 403, code: "TOO_MANY_ATTEMPTS" }, "too-many-attempts"],
    [{ status: 429 }, "too-many-attempts"],
    [{ status: 502 }, "unavailable"],
    [new TypeError("Failed to fetch"), "unavailable"],
  ] as const)("maps %j to %s", async (outcome, expected) => {
    const gateway = createAuthGateway(respondingWith(outcome))
    await expect(gateway.verifyCode(PHONE, "482913")).resolves.toBe(expected)
  })
})

import { describe, expect, it, vi } from "vitest"

import { createAuthGateway, type PhoneOtpApi } from "./auth-gateway"

describe("mobile auth-gateway (web-aligned pattern)", () => {
  it("returns 'sent' when sendOtp succeeds", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn().mockResolvedValue({ error: null }),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.sendCode("+919876543210")

    expect(result).toBe("sent")
    expect(api.sendOtp).toHaveBeenCalledWith({ phoneNumber: "+919876543210" })
  })

  it("returns 'sent' even on NO_ACCOUNT_FOR_PHONE to prevent user enumeration / hacker calls", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn().mockResolvedValue({
        error: { status: 400, code: "NO_ACCOUNT_FOR_PHONE" },
      }),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.sendCode("+919876543210")

    // Never reveals whether a number is registered on send-otp
    expect(result).toBe("sent")
  })

  it("returns 'rate-limited' on 429", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn().mockResolvedValue({
        error: { status: 429 },
      }),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.sendCode("+919876543210")

    expect(result).toBe("rate-limited")
  })

  it("returns 'unavailable' on network failure", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi
        .fn()
        .mockRejectedValue(new TypeError("Network request failed")),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.sendCode("+919876543210")

    expect(result).toBe("unavailable")
  })

  it("returns 'verified' when verify succeeds", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn().mockResolvedValue({ error: null }),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.verifyCode("+919876543210", "123456")

    expect(result).toBe("verified")
    expect(api.verify).toHaveBeenCalledWith({
      phoneNumber: "+919876543210",
      code: "123456",
    })
  })

  it("returns 'invalid-code' on INVALID_OTP", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn().mockResolvedValue({
        error: { status: 400, code: "INVALID_OTP" },
      }),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.verifyCode("+919876543210", "000000")

    expect(result).toBe("invalid-code")
  })

  it("returns 'invalid-code' on NO_ACCOUNT_FOR_PHONE at verify time", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn().mockResolvedValue({
        error: { status: 400, code: "NO_ACCOUNT_FOR_PHONE" },
      }),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.verifyCode("+919876543210", "123456")

    expect(result).toBe("invalid-code")
  })

  it("returns 'too-many-attempts' on 429", async () => {
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn().mockResolvedValue({
        error: { status: 429, code: "TOO_MANY_ATTEMPTS" },
      }),
    }
    const gateway = createAuthGateway(api)
    const result = await gateway.verifyCode("+919876543210", "123456")

    expect(result).toBe("too-many-attempts")
  })

  it("signOut clears query cache and invokes authClient.signOut", async () => {
    const mockClearCache = vi.fn().mockResolvedValue(undefined)
    const mockSignOut = vi.fn().mockResolvedValue({})
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(
      api,
      { signOut: mockSignOut },
      mockClearCache
    )

    await gateway.signOut()

    expect(mockSignOut).toHaveBeenCalled()
    expect(mockClearCache).toHaveBeenCalled()
  })

  it("signOut clears query cache even if authClient.signOut fails", async () => {
    const mockClearCache = vi.fn().mockResolvedValue(undefined)
    const mockSignOut = vi.fn().mockRejectedValue(new Error("Network failed"))
    const api: PhoneOtpApi = {
      sendOtp: vi.fn(),
      verify: vi.fn(),
    }
    const gateway = createAuthGateway(
      api,
      { signOut: mockSignOut },
      mockClearCache
    )

    await gateway.signOut()

    expect(mockSignOut).toHaveBeenCalled()
    expect(mockClearCache).toHaveBeenCalled()
  })
})

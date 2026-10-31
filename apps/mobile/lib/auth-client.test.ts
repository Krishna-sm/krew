import { describe, expect, it } from "vitest"
import { authClient } from "./auth-client"

describe("mobile authClient", () => {
  it("exposes phone OTP and expo methods", () => {
    expect(typeof authClient.phoneNumber.sendOtp).toBe("function")
    expect(typeof authClient.phoneNumber.verify).toBe("function")
    expect(typeof authClient.getCookie).toBe("function")
  })
})

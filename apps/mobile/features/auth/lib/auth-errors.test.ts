import { describe, expect, it } from "vitest"
import {
  AUTH_SUCCESS_MESSAGES,
  SEND_FAILURE,
  VERIFY_FAILURE,
} from "./auth-errors"

describe("auth messages and failures", () => {
  it("provides user-facing messages for send failures", () => {
    expect(SEND_FAILURE["rate-limited"]).toBe(
      "Too many attempts. Try again in a few minutes."
    )
    expect(SEND_FAILURE.unavailable).toBe(
      "We couldn't send the code. Check your connection and try again."
    )
  })

  it("provides user-facing messages for verify failures", () => {
    expect(VERIFY_FAILURE["invalid-code"]).toBe("Invalid or expired code.")
    expect(VERIFY_FAILURE["too-many-attempts"]).toBe(
      "Too many attempts. Try again in a few minutes."
    )
    expect(VERIFY_FAILURE.unavailable).toBe(
      "We couldn't check the code. Check your connection and try again."
    )
  })

  it("provides success message for OTP sent", () => {
    expect(AUTH_SUCCESS_MESSAGES.OTP_SENT).toBe("Verification code sent.")
  })
})

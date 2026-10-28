import type { SendCodeResult, VerifyCodeResult } from "./auth-gateway"

const TOO_MANY_ATTEMPTS = "Too many attempts. Try again in a few minutes."

export const SEND_FAILURE: Record<Exclude<SendCodeResult, "sent">, string> = {
  "rate-limited": TOO_MANY_ATTEMPTS,
  unavailable:
    "We couldn't send the code. Check your connection and try again.",
}

export const VERIFY_FAILURE: Record<
  Exclude<VerifyCodeResult, "verified">,
  string
> = {
  "invalid-code": "Invalid or expired code.",
  "too-many-attempts": TOO_MANY_ATTEMPTS,
  unavailable:
    "We couldn't check the code. Check your connection and try again.",
}

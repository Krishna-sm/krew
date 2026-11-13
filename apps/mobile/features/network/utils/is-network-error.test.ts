import { describe, expect, it } from "vitest"

import { isNetworkError } from "./is-network-error"

describe("isNetworkError", () => {
  it("marks a fetch TypeError as a network error while online", () => {
    const error = new TypeError("Failed to fetch")
    expect(isNetworkError(error, true)).toBe(true)

    const rnError = new TypeError("Network request failed")
    expect(isNetworkError(rnError, true)).toBe(true)

    const customTypeError = { name: "TypeError", message: "Failed" }
    expect(isNetworkError(customTypeError, true)).toBe(true)
  })

  it("marks errors with network failure messages as network errors", () => {
    const err1 = new Error("Network request failed")
    expect(isNetworkError(err1, true)).toBe(true)

    const err2 = new Error("Failed to fetch resource")
    expect(isNetworkError(err2, true)).toBe(true)
  })

  it("marks any failure while offline as a network error", () => {
    const wrongOtp = new Error("WRONG_OTP")
    expect(isNetworkError(wrongOtp, false)).toBe(true)

    const noAccount = new Error("NO_ACCOUNT_FOR_PHONE")
    expect(isNetworkError(noAccount, false)).toBe(true)

    const rateLimit = new Error("429 Too Many Requests")
    expect(isNetworkError(rateLimit, false)).toBe(true)

    const unknownError = "Some random string failure"
    expect(isNetworkError(unknownError, false)).toBe(true)
  })

  it("does not mark non-network errors as network errors while online", () => {
    const wrongOtp = new Error("WRONG_OTP")
    expect(isNetworkError(wrongOtp, true)).toBe(false)

    const noAccount = new Error("NO_ACCOUNT_FOR_PHONE")
    expect(isNetworkError(noAccount, true)).toBe(false)

    const rateLimit = new Error("429")
    expect(isNetworkError(rateLimit, true)).toBe(false)

    expect(isNetworkError(null, true)).toBe(false)
    expect(isNetworkError(undefined, true)).toBe(false)
  })
})

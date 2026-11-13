import { describe, expect, it } from "vitest"

import { OTP_CODE_LENGTH, phoneSignInSchema, verifyCodeSchema } from "./index"

describe("@krew/contracts-auth", () => {
  it("parses valid phone and country payload successfully", () => {
    const result = phoneSignInSchema.safeParse({
      country: "IN",
      phone: "9876543210",
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toEqual({
        country: "IN",
        phone: "9876543210",
      })
    }
  })

  it("fails when phone is empty string", () => {
    const result = phoneSignInSchema.safeParse({
      country: "IN",
      phone: "",
    })

    expect(result.success).toBe(false)
  })

  it("fails when country is unsupported", () => {
    const result = phoneSignInSchema.safeParse({
      country: "ZZ",
      phone: "9876543210",
    })

    expect(result.success).toBe(false)
  })

  it("accepts only a complete numeric code", () => {
    expect(OTP_CODE_LENGTH).toBe(6)
    expect(verifyCodeSchema.safeParse({ code: "482913" }).success).toBe(true)
    expect(verifyCodeSchema.safeParse({ code: "48291" }).success).toBe(false)
    expect(verifyCodeSchema.safeParse({ code: "48291a" }).success).toBe(false)
    expect(verifyCodeSchema.safeParse({ code: "" }).success).toBe(false)
  })
})

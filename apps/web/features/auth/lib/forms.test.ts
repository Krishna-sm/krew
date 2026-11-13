import type { PhoneSignInInput, VerifyCodeInput } from "@krew/contracts-auth"
import type { ResolverOptions } from "react-hook-form"
import { describe, expect, it } from "vitest"

import { codeFormResolver, phoneFormResolver } from "./forms"

const phoneOptions: ResolverOptions<PhoneSignInInput> = {
  fields: {},
  shouldUseNativeValidation: false,
}

const codeOptions: ResolverOptions<VerifyCodeInput> = {
  fields: {},
  shouldUseNativeValidation: false,
}

const validatePhone = (values: PhoneSignInInput) =>
  phoneFormResolver(values, undefined, phoneOptions)

const validateCode = (values: VerifyCodeInput) =>
  codeFormResolver(values, undefined, codeOptions)

describe("phoneFormResolver", () => {
  it("asks for a number when the field is empty", async () => {
    const { errors } = await validatePhone({ country: "IN", phone: "" })
    expect(errors.phone?.message).toBe("Please enter your mobile number.")
  })

  it.each([
    ["IN", "12345"],
    ["IN", "4155552671"],
    ["IN", "+1 415 555 2671"],
  ] as const)("rejects %s %s", async (country, phone) => {
    const { errors } = await validatePhone({ country, phone })
    expect(errors.phone?.message).toBe(
      "Please enter a valid mobile number for the selected country."
    )
  })

  it.each([
    ["IN", "9876543210"],
    ["IN", "+91 98765 43210"],
    ["IN", "098765 43210"],
    ["US", "(415) 555-2671"],
  ] as const)("accepts %s %s as typed or pasted", async (country, phone) => {
    const { errors } = await validatePhone({ country, phone })
    expect(errors).toEqual({})
  })
})

describe("codeFormResolver", () => {
  it.each(["", "48291"])("rejects an incomplete code %j", async (code) => {
    const { errors } = await validateCode({ code })
    expect(errors.code?.message).toBe("Enter the 6-digit code.")
  })

  it("accepts a complete code", async () => {
    const { errors } = await validateCode({ code: "482913" })
    expect(errors).toEqual({})
  })
})

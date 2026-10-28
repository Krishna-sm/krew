import { SUPPORTED_COUNTRY_CODES } from "@krew/infra/phoneNumber"
import { z } from "zod"

export const phoneSignInSchema = z.object({
  country: z.enum(SUPPORTED_COUNTRY_CODES),
  phone: z.string().trim().min(1),
})

export type PhoneSignInInput = z.input<typeof phoneSignInSchema>
export type PhoneSignInOutput = z.output<typeof phoneSignInSchema>

export const phoneSignInMessages = {
  country: {
    invalid: "Please select a valid supported country.",
  },
  phone: {
    required: "Please enter your mobile number.",
    invalid: "Please enter a valid mobile number for the selected country.",
  },
} as const

export const OTP_CODE_LENGTH = 6

export const verifyCodeSchema = z.object({
  code: z.string().regex(new RegExp(`^\\d{${OTP_CODE_LENGTH}}$`)),
})

export type VerifyCodeInput = z.input<typeof verifyCodeSchema>

export const verifyCodeMessages = {
  code: {
    required: `Enter the ${OTP_CODE_LENGTH}-digit code.`,
    invalid: `Enter the ${OTP_CODE_LENGTH}-digit code.`,
  },
} as const

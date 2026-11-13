import type { SupportedCountryCode } from "@krew/infra/phoneNumber"

export type SendCodeResult = "sent" | "rate-limited" | "unavailable"

export type VerifyCodeResult =
  | "verified"
  | "invalid-code"
  | "too-many-attempts"
  | "expired"
  | "unavailable"

export interface PhoneSignInData {
  country: SupportedCountryCode
  phone: string
}

export interface LoginScreenProps {
  defaultValues?: PhoneSignInData
  loading?: boolean
  disabled?: boolean
  errorMessage?: string | null
  onSendCode: (data: PhoneSignInData) => Promise<SendCodeResult | void> | void
}

export interface VerifyOtpScreenProps {
  phoneNumber: string
  country?: SupportedCountryCode
  codeLength?: number
  loading?: boolean
  errorMessage?: string | null
  attemptsLeft?: number
  rateLimited?: boolean
  onRateLimitDismiss?: () => void
  onVerify: (code: string) => Promise<VerifyCodeResult | void> | void
  onResend: () => Promise<SendCodeResult | void> | void
  onChangeNumber: () => void
}

export interface AuthFlowProps {
  onSuccess?: () => void
  mockDelayMs?: number
}

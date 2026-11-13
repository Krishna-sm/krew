import { isNetworkError } from "@/features/network/utils/is-network-error"
import { authClient } from "@/lib/auth-client"
import { clearQueryCache } from "@/lib/query-client"

import type { SendCodeResult, VerifyCodeResult } from "../types"

export interface AuthGateway {
  sendCode(phoneNumber: string): Promise<SendCodeResult>
  verifyCode(phoneNumber: string, code: string): Promise<VerifyCodeResult>
  signOut(): Promise<void>
}

interface OtpApiError {
  status: number
  code?: string
}

interface OtpApiResponse {
  error: OtpApiError | null
}

export interface PhoneOtpApi {
  sendOtp(body: { phoneNumber: string }): Promise<OtpApiResponse>
  verify(body: { phoneNumber: string; code: string }): Promise<OtpApiResponse>
}

const NETWORK_FAILURE: OtpApiError = { status: 0 }

const NO_ACCOUNT = "NO_ACCOUNT_FOR_PHONE"

const REJECTED_CODE = new Set([
  "INVALID_OTP",
  "OTP_NOT_FOUND",
  "OTP_EXPIRED",
  NO_ACCOUNT,
])

async function errorOf(
  request: () => Promise<OtpApiResponse>
): Promise<OtpApiError | null> {
  try {
    return (await request()).error
  } catch (error) {
    if (isNetworkError(error)) return NETWORK_FAILURE
    throw error
  }
}

export function createAuthGateway(
  api: PhoneOtpApi = authClient.phoneNumber,
  client: { signOut: () => Promise<unknown> } = authClient,
  clearCache: () => Promise<void> = clearQueryCache
): AuthGateway {
  return {
    async sendCode(phoneNumber) {
      const error = await errorOf(() => api.sendOtp({ phoneNumber }))
      // #23: the screen never reveals whether a number is registered.
      if (!error || error.code === NO_ACCOUNT) return "sent"
      if (error.status === 429) return "rate-limited"
      return "unavailable"
    },
    async verifyCode(phoneNumber, code) {
      const error = await errorOf(() => api.verify({ phoneNumber, code }))
      if (!error) return "verified"
      if (error.status === 429 || error.code === "TOO_MANY_ATTEMPTS") {
        return "too-many-attempts"
      }
      if (error.code && REJECTED_CODE.has(error.code)) return "invalid-code"
      return "unavailable"
    },
    async signOut() {
      try {
        await client.signOut()
      } catch {
        // clear local session even if network fails
      }
      try {
        await clearCache()
      } catch {
        // clear local query cache even if storage errors
      }
    },
  }
}

export const authGateway = createAuthGateway()

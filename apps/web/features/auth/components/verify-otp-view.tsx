"use client"

import { formatPhoneNumber } from "@krew/infra/phoneNumber"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { authClient } from "@/lib/use-auth"

import { useAuthFlow } from "../context/auth-flow-context"
import { createAuthGateway } from "../lib/auth-gateway"
import { VerifyOtpScreen } from "./verify-otp-screen"

const gateway = createAuthGateway(authClient.phoneNumber)

export function VerifyOtpView() {
  const router = useRouter()
  const { pendingOtp, isHydrated, clearPendingOtp } = useAuthFlow()

  useEffect(() => {
    if (isHydrated && !pendingOtp) {
      router.replace("/login")
    }
  }, [isHydrated, pendingOtp, router])

  if (!pendingOtp) {
    return null
  }

  const { phone, e164 } = pendingOtp
  const formattedPhone = formatPhoneNumber(phone.phone, phone.country)

  return (
    <VerifyOtpScreen
      phoneNumber={formattedPhone}
      onVerify={async (code) => {
        const result = await gateway.verifyCode(e164, code)
        if (result === "verified") {
          clearPendingOtp()
          router.replace("/")
        }
        return result
      }}
      onResend={() => gateway.sendCode(e164)}
      onChangeNumber={() => {
        clearPendingOtp()
        router.push("/login")
      }}
    />
  )
}

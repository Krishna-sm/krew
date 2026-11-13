"use client"

import { normalizeToE164 } from "@krew/infra/phoneNumber"
import { useRouter } from "next/navigation"

import { authClient } from "@/lib/use-auth"

import { useAuthFlow } from "../context/auth-flow-context"
import { createAuthGateway } from "../lib/auth-gateway"
import { LoginScreen } from "./login-screen"

const gateway = createAuthGateway(authClient.phoneNumber)

export function LoginView() {
  const router = useRouter()
  const { setPendingOtp } = useAuthFlow()

  return (
    <LoginScreen
      onSendCode={async (phone) => {
        const e164 = normalizeToE164(phone.phone, phone.country)
        const result = await gateway.sendCode(e164)
        if (result === "sent") {
          setPendingOtp({ phone, e164 })
          router.push("/verify-otp")
        }
        return result
      }}
    />
  )
}

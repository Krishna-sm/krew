"use client"

import type { PhoneSignInInput } from "@krew/contracts-auth"
import { formatPhoneNumber, normalizeToE164 } from "@krew/infra/phoneNumber"
import { useState } from "react"

import type { AuthGateway } from "../lib/auth-gateway"
import { AuthShell } from "./auth-shell"
import { LoginScreen } from "./login-screen"
import { VerifyOtpScreen } from "./verify-otp-screen"

type LoginState =
  | { step: "phone"; phone: PhoneSignInInput }
  | { step: "code"; phone: PhoneSignInInput; e164: string }

export interface LoginFlowProps {
  gateway: AuthGateway
  onSignedIn: () => void
}

export function LoginFlow({ gateway, onSignedIn }: LoginFlowProps) {
  const [state, setState] = useState<LoginState>({
    step: "phone",
    phone: { country: "IN", phone: "" },
  })

  return (
    <AuthShell>
      {state.step === "phone" ? (
        <LoginScreen
          defaultValues={state.phone}
          onSendCode={async (phone) => {
            const e164 = normalizeToE164(phone.phone, phone.country)
            const result = await gateway.sendCode(e164)
            if (result === "sent") {
              setState({ step: "code", phone, e164 })
            }
            return result
          }}
        />
      ) : (
        <VerifyOtpScreen
          phoneNumber={formatPhoneNumber(
            state.phone.phone,
            state.phone.country
          )}
          onVerify={async (code) => {
            const result = await gateway.verifyCode(state.e164, code)
            if (result === "verified") onSignedIn()
            return result
          }}
          onResend={async () => {
            return gateway.sendCode(state.e164)
          }}
          onChangeNumber={() => setState({ step: "phone", phone: state.phone })}
        />
      )}
    </AuthShell>
  )
}

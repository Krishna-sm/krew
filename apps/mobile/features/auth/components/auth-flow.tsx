import { formatPhoneNumber } from "@krew/infra/phoneNumber"
import * as React from "react"

import type { AuthFlowProps, PhoneSignInData } from "../types"
import { LoginScreen } from "./login-screen"
import { VerifyOtpScreen } from "./verify-otp-screen"

type FlowState =
  | { step: "phone"; phone: PhoneSignInData }
  | {
      step: "otp"
      phone: PhoneSignInData
      formattedPhone: string
      attemptsLeft: number
    }

export function AuthFlow({ onSuccess, mockDelayMs = 600 }: AuthFlowProps) {
  const [state, setState] = React.useState<FlowState>({
    step: "phone",
    phone: { country: "IN", phone: "" },
  })
  const [loading, setLoading] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  const handleSendCode = async (data: PhoneSignInData) => {
    setLoading(true)
    setErrorMessage(null)

    if (mockDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, mockDelayMs))
    }

    const formatted = formatPhoneNumber(data.phone, data.country)
    setLoading(false)
    setState({
      step: "otp",
      phone: data,
      formattedPhone: formatted,
      attemptsLeft: 3,
    })
  }

  const handleVerify = async (code: string) => {
    if (state.step !== "otp") return

    setLoading(true)
    setErrorMessage(null)

    if (mockDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, mockDelayMs))
    }

    setLoading(false)

    // Demo / test case: "000000" triggers error to test failure UI
    if (code === "000000") {
      const remaining = Math.max(0, state.attemptsLeft - 1)
      setState({ ...state, attemptsLeft: remaining })

      if (remaining === 0) {
        setErrorMessage("Too many attempts. Try again in a few minutes.")
      } else {
        setErrorMessage(`Invalid code. ${remaining} attempts left.`)
      }
      return
    }

    if (onSuccess) {
      onSuccess()
    }
  }

  const handleResend = async () => {
    if (state.step !== "otp") return
    setLoading(true)
    setErrorMessage(null)

    if (mockDelayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, mockDelayMs))
    }

    setLoading(false)
    setState({
      ...state,
      attemptsLeft: 3,
    })
  }

  const handleChangeNumber = () => {
    setErrorMessage(null)
    setState({
      step: "phone",
      phone: state.phone,
    })
  }

  if (state.step === "phone") {
    return (
      <LoginScreen
        defaultValues={state.phone}
        loading={loading}
        errorMessage={errorMessage}
        onSendCode={handleSendCode}
      />
    )
  }

  return (
    <VerifyOtpScreen
      phoneNumber={state.formattedPhone}
      country={state.phone.country}
      loading={loading}
      errorMessage={errorMessage}
      attemptsLeft={state.attemptsLeft}
      onVerify={handleVerify}
      onResend={handleResend}
      onChangeNumber={handleChangeNumber}
    />
  )
}

import {
  formatPhoneNumber,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import { router, useLocalSearchParams } from "expo-router"
import { VerifyOtpScreen } from "../features/auth/components/verify-otp-screen"

export default function VerifyOtpRoute() {
  const params = useLocalSearchParams<{
    country?: string
    phone?: string
  }>()

  const country = (params.country as SupportedCountryCode) || "IN"
  const phone = params.phone || ""
  const formattedPhone = phone ? formatPhoneNumber(phone, country) : phone

  const handleVerify = (_code: string) => {
    router.replace("/")
  }

  const handleResend = () => {}

  const handleChangeNumber = () => {
    router.back()
  }

  return (
    <VerifyOtpScreen
      phoneNumber={formattedPhone}
      onVerify={handleVerify}
      onResend={handleResend}
      onChangeNumber={handleChangeNumber}
    />
  )
}

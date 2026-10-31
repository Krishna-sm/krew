import {
  formatPhoneNumber,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import { toast } from "@krew/ui-native/components/toast"
import { router, useLocalSearchParams } from "expo-router"
import { VerifyOtpScreen } from "../features/auth/components/verify-otp-screen"
import {
  getIsOnline,
  isNetworkError,
  reportNetworkError,
} from "../features/network"

export default function VerifyOtpRoute() {
  const params = useLocalSearchParams<{
    country?: string
    phone?: string
  }>()

  const country = (params.country as SupportedCountryCode) || "IN"
  const phone = params.phone || ""
  const formattedPhone = phone ? formatPhoneNumber(phone, country) : phone

  const handleVerify = async (code: string) => {
    try {
      if (!getIsOnline()) {
        throw new TypeError("Network request failed")
      }
      // Demo / test case: "000000" simulates invalid OTP
      if (code === "000000") {
        throw new Error("INVALID_OTP")
      }
      router.replace("/")
    } catch (error) {
      if (isNetworkError(error)) {
        reportNetworkError(error, () => handleVerify(code))
      } else {
        toast.error("Invalid verification code")
      }
    }
  }

  const handleResend = async () => {
    try {
      if (!getIsOnline()) {
        throw new TypeError("Network request failed")
      }
    } catch (error) {
      if (isNetworkError(error)) {
        reportNetworkError(error, handleResend)
      } else {
        toast.error("Failed to resend code")
      }
    }
  }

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

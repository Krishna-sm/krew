import { toast } from "@krew/ui-native/components/toast"
import { router } from "expo-router"
import { LoginScreen } from "../features/auth/components/login-screen"
import type { PhoneSignInData } from "../features/auth/types"
import {
  getIsOnline,
  isNetworkError,
  reportNetworkError,
} from "../features/network"

export default function LoginRoute() {
  const handleSendCode = async (data: PhoneSignInData) => {
    try {
      if (!getIsOnline()) {
        throw new TypeError("Network request failed")
      }
      router.push({
        pathname: "/verify-otp",
        params: {
          country: data.country,
          phone: data.phone,
        },
      })
    } catch (error) {
      if (isNetworkError(error)) {
        reportNetworkError(error, () => handleSendCode(data))
      } else {
        toast.error("Failed to send verification code")
      }
    }
  }

  return <LoginScreen onSendCode={handleSendCode} />
}

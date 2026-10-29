import { router } from "expo-router"
import { LoginScreen } from "../features/auth/components/login-screen"
import type { PhoneSignInData } from "../features/auth/types"

export default function LoginRoute() {
  const handleSendCode = (data: PhoneSignInData) => {
    router.push({
      pathname: "/verify-otp",
      params: {
        country: data.country,
        phone: data.phone,
      },
    })
  }

  return <LoginScreen onSendCode={handleSendCode} />
}

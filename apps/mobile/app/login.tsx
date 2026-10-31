import { normalizeToE164 } from "@krew/infra/phoneNumber"
import { toast } from "@krew/ui-native/components/toast"
import { router } from "expo-router"
import * as React from "react"
import { LoginScreen } from "../features/auth/components/login-screen"
import {
  AUTH_SUCCESS_MESSAGES,
  SEND_FAILURE,
} from "../features/auth/lib/auth-errors"
import { authGateway } from "../features/auth/lib/auth-gateway"
import type { PhoneSignInData } from "../features/auth/types"
import {
  isNetworkError,
  NetworkErrorView,
  reportNetworkError,
  useNetworkStatus,
} from "../features/network"
import { authClient } from "../lib/auth-client"

export default function LoginRoute() {
  const { isOnline, status, retry } = useNetworkStatus()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (!isSessionPending && session) {
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace("/(main)/home")
    }
  }, [session, isSessionPending])

  if (!isOnline) {
    return (
      <NetworkErrorView loading={status === "reconnecting"} onRetry={retry} />
    )
  }

  const handleSendCode = async (data: PhoneSignInData) => {
    setLoading(true)
    try {
      const e164 = normalizeToE164(data.phone, data.country)
      const result = await authGateway.sendCode(e164)
      if (result === "sent") {
        toast.success(AUTH_SUCCESS_MESSAGES.OTP_SENT, { position: "top" })
        router.push({
          pathname: "/verify-otp",
          params: {
            country: data.country,
            phone: data.phone,
            e164,
          },
        })
        return
      }

      if (result === "unavailable") {
        reportNetworkError(new Error("unavailable"), () => {
          void handleSendCode(data)
        })
      }
      toast.error(SEND_FAILURE[result], { position: "top" })
    } catch (error) {
      if (isNetworkError(error)) {
        reportNetworkError(error, () => {
          void handleSendCode(data)
        })
      }
      toast.error(SEND_FAILURE.unavailable, { position: "top" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <LoginScreen
      loading={loading}
      disabled={!isOnline}
      onSendCode={handleSendCode}
    />
  )
}

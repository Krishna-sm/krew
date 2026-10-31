import {
  formatPhoneNumber,
  normalizeToE164,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import { toast } from "@krew/ui-native/components/toast"
import { router, useLocalSearchParams } from "expo-router"
import * as React from "react"
import { VerifyOtpScreen } from "../features/auth/components/verify-otp-screen"
import {
  AUTH_SUCCESS_MESSAGES,
  SEND_FAILURE,
  VERIFY_FAILURE,
} from "../features/auth/lib/auth-errors"
import { authGateway } from "../features/auth/lib/auth-gateway"
import {
  isNetworkError,
  NetworkErrorView,
  reportNetworkError,
  useNetworkStatus,
} from "../features/network"
import { authClient } from "../lib/auth-client"

export default function VerifyOtpRoute() {
  const { isOnline, status, retry } = useNetworkStatus()
  const { data: session, isPending: isSessionPending } = authClient.useSession()
  const [loading, setLoading] = React.useState(false)
  const [rateLimited, setRateLimited] = React.useState(false)

  const params = useLocalSearchParams<{
    country?: string
    phone?: string
    e164?: string
  }>()

  React.useEffect(() => {
    if (!isSessionPending && session) {
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace("/(main)/home")
    }
  }, [session, isSessionPending])

  const country = (params.country as SupportedCountryCode) || "IN"
  const phone = params.phone || ""
  const formattedPhone = phone ? formatPhoneNumber(phone, country) : phone
  const e164 = params.e164 || (phone ? normalizeToE164(phone, country) : "")

  if (!isOnline) {
    return (
      <NetworkErrorView loading={status === "reconnecting"} onRetry={retry} />
    )
  }

  const handleVerify = async (code: string) => {
    setLoading(true)
    try {
      if (!isOnline) {
        throw new TypeError("Network request failed")
      }
      const result = await authGateway.verifyCode(e164, code)
      if (result === "verified") {
        if (router.canDismiss()) {
          router.dismissAll()
        }
        router.replace("/(main)/home")
      } else if (result === "too-many-attempts") {
        setRateLimited(true)
      } else {
        if (result === "unavailable") {
          reportNetworkError(new Error("unavailable"), () => {
            void handleVerify(code)
          })
        }
        toast.error(VERIFY_FAILURE[result], { position: "top" })
      }
    } catch (error) {
      if (isNetworkError(error)) {
        reportNetworkError(error, () => {
          void handleVerify(code)
        })
        toast.error(VERIFY_FAILURE.unavailable, { position: "top" })
      } else {
        toast.error(VERIFY_FAILURE.unavailable, { position: "top" })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    setLoading(true)
    try {
      if (!isOnline) {
        throw new TypeError("Network request failed")
      }
      const result = await authGateway.sendCode(e164)
      if (result === "sent") {
        toast.success(AUTH_SUCCESS_MESSAGES.OTP_SENT, { position: "top" })
      } else if (result === "rate-limited") {
        setRateLimited(true)
      } else {
        if (result === "unavailable") {
          reportNetworkError(new Error("unavailable"), () => {
            void handleResend()
          })
        }
        toast.error(SEND_FAILURE[result], { position: "top" })
      }
    } catch (error) {
      if (isNetworkError(error)) {
        reportNetworkError(error, () => {
          void handleResend()
        })
        toast.error(SEND_FAILURE.unavailable, { position: "top" })
      } else {
        toast.error(SEND_FAILURE.unavailable, { position: "top" })
      }
    } finally {
      setLoading(false)
    }
  }

  const handleChangeNumber = () => {
    router.back()
  }

  return (
    <VerifyOtpScreen
      phoneNumber={formattedPhone}
      loading={loading}
      rateLimited={rateLimited}
      onRateLimitDismiss={() => setRateLimited(false)}
      onVerify={handleVerify}
      onResend={handleResend}
      onChangeNumber={handleChangeNumber}
    />
  )
}

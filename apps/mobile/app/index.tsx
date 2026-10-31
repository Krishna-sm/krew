import { router } from "expo-router"
import * as React from "react"
import {
  isNetworkError,
  NetworkErrorView,
  useNetworkStatus,
} from "../features/network"
import { SplashScreen } from "../features/splash/components/splash-screen"
import { StorageKey, useStorage } from "../hooks/use-storage"
import { authClient } from "../lib/auth-client"

export default function Index() {
  const { isOnline, status, retry } = useNetworkStatus()
  const storage = useStorage()
  const [networkFailed, setNetworkFailed] = React.useState(false)

  const checkSession = React.useCallback(async () => {
    if (!isOnline) {
      setNetworkFailed(true)
      return
    }

    try {
      const sessionResult = await authClient.getSession()
      if (sessionResult?.data?.session) {
        if (router.canDismiss()) {
          router.dismissAll()
        }
        router.replace("/(main)/home")
        return
      }

      const onboarded = await storage.get(
        StorageKey.ONBOARDING_COMPLETED,
        false
      )
      if (router.canDismiss()) {
        router.dismissAll()
      }
      if (onboarded) {
        router.replace("/login")
      } else {
        router.replace("/onboarding")
      }
    } catch (error) {
      if (isNetworkError(error, isOnline)) {
        // Losing network on splash does not count as signed out
        setNetworkFailed(true)
      } else {
        const onboarded = await storage.get(
          StorageKey.ONBOARDING_COMPLETED,
          false
        )
        if (router.canDismiss()) {
          router.dismissAll()
        }
        router.replace(onboarded ? "/login" : "/onboarding")
      }
    }
  }, [isOnline, storage])

  const handleRetry = React.useCallback(async () => {
    setNetworkFailed(false)
    await retry()
    await checkSession()
  }, [retry, checkSession])

  if (!isOnline || networkFailed) {
    return (
      <NetworkErrorView
        loading={status === "reconnecting"}
        onRetry={handleRetry}
      />
    )
  }

  return <SplashScreen onFinish={checkSession} />
}

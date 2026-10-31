import { router } from "expo-router"
import * as React from "react"
import { OnboardingScreen } from "../features/onboarding/components/onboarding-screen"
import { StorageKey, useStorage } from "../hooks/use-storage"
import { authClient } from "../lib/auth-client"

export default function Onboarding() {
  const { data: session, isPending } = authClient.useSession()
  const storage = useStorage()

  React.useEffect(() => {
    if (!isPending && session) {
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace("/(main)/home")
    }
  }, [session, isPending])

  const handleContinue = async () => {
    await storage.set(StorageKey.ONBOARDING_COMPLETED, true)
    if (router.canDismiss()) {
      router.dismissAll()
    }
    router.replace("/login")
  }

  return <OnboardingScreen onContinue={handleContinue} />
}

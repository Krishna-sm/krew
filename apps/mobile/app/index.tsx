import { router } from "expo-router"
import * as React from "react"

import { useStartRoute } from "@/features/auth/hooks/use-start-route"
import { SplashScreen } from "@/features/splash/components/splash-screen"

export default function Index() {
  const route = useStartRoute()

  React.useEffect(() => {
    if (!route) return
    if (router.canDismiss()) router.dismissAll()
    router.replace(route)
  }, [route])

  return <SplashScreen />
}

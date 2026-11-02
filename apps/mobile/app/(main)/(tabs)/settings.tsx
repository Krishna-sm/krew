import { authGateway } from "@/features/auth/lib/auth-gateway"
import { SettingsScreen } from "@/features/settings"
import { authClient } from "@/lib/auth-client"
import { router } from "expo-router"
import * as React from "react"

export default function SettingsRoute() {
  const { data: session } = authClient.useSession()
  const [signingOut, setSigningOut] = React.useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authGateway.signOut()
    } finally {
      setSigningOut(false)
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace("/login")
    }
  }

  return (
    <SettingsScreen
      userName={session?.user?.name}
      userPhone={session?.user?.phoneNumber}
      signingOut={signingOut}
      onSignOut={handleSignOut}
    />
  )
}

import { Redirect, Stack } from "expo-router"

import { AppUpdateHost } from "@/features/app-update"
import { AppLoadingSkeleton } from "@/features/home"
import { authClient } from "@/lib/auth-client"

export default function MainLayout() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return <AppLoadingSkeleton testID="main-loading-skeleton" />
  }

  if (!session) {
    return <Redirect href="/login" />
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <AppUpdateHost />
    </>
  )
}

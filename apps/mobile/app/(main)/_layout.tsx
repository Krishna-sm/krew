import { AppLoadingSkeleton } from "@/components/app-loading-skeleton"
import { AppUpdateHost } from "@/features/app-update"
import { authClient } from "@/lib/auth-client"
import { Redirect, Stack } from "expo-router"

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

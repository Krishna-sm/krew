import { AppUpdateHost } from "@/features/app-update"
import { authClient } from "@/lib/auth-client"
import { Redirect, Stack } from "expo-router"
import { ActivityIndicator, View } from "react-native"

export default function MainLayout() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <View
        testID="main-loading-indicator"
        className="flex-1 items-center justify-center bg-bg"
      >
        <ActivityIndicator size="large" />
      </View>
    )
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

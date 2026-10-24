import { mobileEnv } from "@krew/env/mobile"
import { Stack } from "expo-router"
import StorybookUI from "../.storybook"

export default function RootLayout() {
  if (mobileEnv.EXPO_PUBLIC_STORYBOOK === "true") {
    return <StorybookUI />
  }

  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
    </Stack>
  )
}

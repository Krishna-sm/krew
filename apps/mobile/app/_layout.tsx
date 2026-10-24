import { Stack } from "expo-router"
import StorybookUI from "../.rnstorybook"
import { mobileEnv } from "../env"
import "../global.css"

export default function RootLayout() {
  if (mobileEnv.EXPO_PUBLIC_STORYBOOK) return <StorybookUI />

  return <Stack screenOptions={{ headerShown: false }} />
}

import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import { ActivityIndicator, View } from "react-native"
import StorybookUI from "../.rnstorybook"
import { mobileEnv } from "../env"
import "../global.css"

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Outfit_400Regular: require("../assets/fonts/Outfit_400Regular.ttf"),
    Outfit_500Medium: require("../assets/fonts/Outfit_500Medium.ttf"),
    Outfit_600SemiBold: require("../assets/fonts/Outfit_600SemiBold.ttf"),
  })

  if (!fontsLoaded) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator />
      </View>
    )
  }

  if (mobileEnv.EXPO_PUBLIC_STORYBOOK) return <StorybookUI />

  return <Stack screenOptions={{ headerShown: false }} />
}

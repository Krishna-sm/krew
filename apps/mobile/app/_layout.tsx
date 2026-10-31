import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import { LocalsProvider } from "@krew/locals/client"
import { Toaster } from "@krew/ui-native/components/toast"
import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import { ActivityIndicator, View } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import StorybookUI from "../.rnstorybook"
import { mobileEnv } from "../env"
import { NetworkAlertHost } from "../features/network"
import { ThemeSystemUI } from "../features/theme/components/theme-system-ui"
import { useRestoredThemePreference } from "../features/theme/hooks/use-restored-theme-preference"
import "../global.css"

export default function RootLayout() {
  const insets = useSafeAreaInsets()

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <LocalsProvider>
          <RootContent />
          <NetworkAlertHost />
        </LocalsProvider>
      </BottomSheetModalProvider>
      <Toaster insets={insets} />
    </GestureHandlerRootView>
  )
}

function RootContent() {
  const themeRestored = useRestoredThemePreference()
  const [fontsLoaded] = useFonts({
    Outfit_400Regular: require("../assets/fonts/Outfit_400Regular.ttf"),
    Outfit_500Medium: require("../assets/fonts/Outfit_500Medium.ttf"),
    Outfit_600SemiBold: require("../assets/fonts/Outfit_600SemiBold.ttf"),
  })

  if (!fontsLoaded || !themeRestored) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator />
      </View>
    )
  }

  return (
    <>
      <ThemeSystemUI />
      {mobileEnv.EXPO_PUBLIC_STORYBOOK ? (
        <StorybookUI />
      ) : (
        <Stack screenOptions={{ headerShown: false }} />
      )}
    </>
  )
}

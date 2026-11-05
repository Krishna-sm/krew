import StorybookUI from "@/.rnstorybook"
import { mobileEnv } from "@/env"
import { NetworkAlertHost } from "@/features/network"
import { NavigationThemeProvider } from "@/features/theme/components/navigation-theme-provider"
import { ThemeSystemUI } from "@/features/theme/components/theme-system-ui"
import { useRestoredThemePreference } from "@/features/theme/hooks/use-restored-theme-preference"
import { StorageKey, storage } from "@/hooks/use-storage"
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import type { Locale } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { Toaster } from "@krew/ui-native/components/toast"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import * as React from "react"
import { ActivityIndicator, View } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import "../global.css"

export default function RootLayout() {
  const insets = useSafeAreaInsets()
  const [initialLocale, setInitialLocale] = React.useState<Locale | null>(null)
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: 1,
            staleTime: 60 * 1000,
          },
        },
      })
  )

  React.useEffect(() => {
    storage
      .get(StorageKey.LOCALE_PREFERENCE)
      .then((saved) => {
        if (saved) setInitialLocale(saved)
      })
      .catch(() => {})
  }, [])

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <BottomSheetModalProvider>
          <LocalsProvider
            locale={initialLocale ?? undefined}
            onLocaleChange={(nextLocale) => {
              setInitialLocale(nextLocale)
              void storage.set(StorageKey.LOCALE_PREFERENCE, nextLocale)
            }}
          >
            <RootContent />
            <NetworkAlertHost />
          </LocalsProvider>
        </BottomSheetModalProvider>
        <Toaster insets={insets} />
      </QueryClientProvider>
    </GestureHandlerRootView>
  )
}

function RootContent() {
  const themeRestored = useRestoredThemePreference()
  const [fontsLoaded] = useFonts({
    Geist_400Regular: require("../assets/fonts/Geist_400Regular.ttf"),
    Geist_500Medium: require("../assets/fonts/Geist_500Medium.ttf"),
    Geist_600SemiBold: require("../assets/fonts/Geist_600SemiBold.ttf"),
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
        <NavigationThemeProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </NavigationThemeProvider>
      )}
    </>
  )
}

import { BottomSheetModalProvider } from "@gorhom/bottom-sheet"
import type { Locale } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import { Toaster } from "@krew/ui-native/components/toast"
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client"
import { useFonts } from "expo-font"
import { Stack } from "expo-router"
import * as React from "react"
import { ActivityIndicator, View } from "react-native"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import StorybookUI from "@/.rnstorybook"
import { mobileEnv } from "@/env"
import {
  NetworkAlertHost,
  NetworkOfflineBannerProvider,
} from "@/features/network"
import {
  MobileThemeProvider,
  useAppTheme,
} from "@/features/theme/components/mobile-theme-provider"
import { NavigationThemeProvider } from "@/features/theme/components/navigation-theme-provider"
import { ThemeServerSync } from "@/features/theme/components/theme-server-sync"
import { ThemeSystemUI } from "@/features/theme/components/theme-system-ui"
import { storage, StorageKey } from "@/hooks/use-storage"
import {
  asyncStoragePersister,
  QUERY_CACHE_BUSTER,
  queryClient,
  setupQueryClientListeners,
} from "@/lib/query-client"

import "../global.css"

export default function RootLayout() {
  const insets = useSafeAreaInsets()
  const [initialLocale, setInitialLocale] = React.useState<Locale | null>(null)

  React.useEffect(() => {
    return setupQueryClientListeners()
  }, [])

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
      <MobileThemeProvider>
        <PersistQueryClientProvider
          client={queryClient}
          persistOptions={{
            persister: asyncStoragePersister,
            buster: QUERY_CACHE_BUSTER,
            maxAge: 1000 * 60 * 60 * 24,
          }}
        >
          <BottomSheetModalProvider>
            <LocalsProvider
              locale={initialLocale ?? undefined}
              onLocaleChange={(nextLocale) => {
                setInitialLocale(nextLocale)
                void storage.set(StorageKey.LOCALE_PREFERENCE, nextLocale)
              }}
            >
              <RootContent />
              <ThemeServerSync />
              <NetworkAlertHost />
            </LocalsProvider>
          </BottomSheetModalProvider>
          <Toaster insets={insets} />
        </PersistQueryClientProvider>
      </MobileThemeProvider>
    </GestureHandlerRootView>
  )
}

function RootContent() {
  const { restored: themeRestored } = useAppTheme()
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
          <NetworkOfflineBannerProvider>
            <Stack screenOptions={{ headerShown: false }} />
          </NetworkOfflineBannerProvider>
        </NavigationThemeProvider>
      )}
    </>
  )
}

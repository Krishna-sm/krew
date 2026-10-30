import { colors } from "@krew/ui-shared/tokens"
import { StatusBar } from "expo-status-bar"
import * as SystemUI from "expo-system-ui"
import * as React from "react"
import { useColorScheme } from "react-native"

export function ThemeSystemUI() {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"

  React.useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.bg[scheme])
  }, [scheme])

  return <StatusBar style="auto" animated />
}

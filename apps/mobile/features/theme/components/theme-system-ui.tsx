import { useTheme } from "@krew/ui-native/theme"
import { StatusBar } from "expo-status-bar"
import * as SystemUI from "expo-system-ui"
import * as React from "react"

export function ThemeSystemUI() {
  const { colors, mode } = useTheme()

  React.useEffect(() => {
    void SystemUI.setBackgroundColorAsync(colors.bg)
  }, [colors.bg])

  return <StatusBar style={mode === "dark" ? "light" : "dark"} animated />
}

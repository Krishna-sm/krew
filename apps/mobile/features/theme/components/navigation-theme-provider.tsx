import { useTheme } from "@krew/ui-native/theme"
import { ThemeProvider } from "expo-router"
import * as React from "react"

import { navigationTheme } from "../navigation-theme"

export function NavigationThemeProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { mode, themeId } = useTheme()
  const theme = React.useMemo(
    () => navigationTheme(mode, themeId),
    [mode, themeId]
  )

  return <ThemeProvider value={theme}>{children}</ThemeProvider>
}

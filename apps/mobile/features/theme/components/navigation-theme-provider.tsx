import { useTheme } from "@krew/ui-native/theme"
import { ThemeProvider } from "expo-router"
import * as React from "react"

import { navigationTheme } from "../navigation-theme"

export function NavigationThemeProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { mode, theme } = useTheme()
  const resolvedTheme = React.useMemo(
    () => navigationTheme(mode, theme),
    [mode, theme]
  )

  return <ThemeProvider value={resolvedTheme}>{children}</ThemeProvider>
}

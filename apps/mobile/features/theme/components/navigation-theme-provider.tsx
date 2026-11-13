import { ThemeProvider } from "expo-router"
import * as React from "react"
import { useColorScheme } from "react-native"

import { navigationTheme } from "../navigation-theme"

export function NavigationThemeProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"
  const theme = React.useMemo(() => navigationTheme(scheme), [scheme])

  return <ThemeProvider value={theme}>{children}</ThemeProvider>
}

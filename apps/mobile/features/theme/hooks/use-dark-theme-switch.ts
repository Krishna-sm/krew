import { useColorScheme } from "react-native"

import { setThemePreference } from "../theme-preference"

export function useDarkThemeSwitch() {
  const isDark = useColorScheme() === "dark"

  const setDark = (dark: boolean) => setThemePreference(dark ? "dark" : "light")

  return { isDark, setDark }
}

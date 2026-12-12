import { listThemes } from "@krew/ui-shared/themes"
import { router } from "expo-router"
import * as React from "react"

import { ThemeScreen } from "@/features/settings"
import { useAppTheme } from "@/features/theme/components/mobile-theme-provider"

export default function ThemeRoute() {
  const {
    themeId,
    preference,
    mode,
    customRgb,
    setThemeId,
    setCustomTheme,
    setPreference,
  } = useAppTheme()
  const themes = React.useMemo(() => listThemes(), [])

  return (
    <ThemeScreen
      themes={themes}
      activeThemeId={themeId}
      preference={preference}
      resolvedMode={mode}
      customRgb={customRgb}
      onSelectTheme={(nextId) => {
        void setThemeId(nextId)
      }}
      onApplyCustomTheme={(rgb) => {
        void setCustomTheme(rgb)
      }}
      onSelectPreference={(nextPref) => {
        void setPreference(nextPref)
      }}
      onBack={() => {
        if (router.canGoBack()) {
          router.back()
        } else {
          router.replace("/settings")
        }
      }}
    />
  )
}

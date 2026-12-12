import { listThemes } from "@krew/ui-shared/themes"
import { router } from "expo-router"
import * as React from "react"

import { ThemeScreen } from "@/features/settings"
import { useAppTheme } from "@/features/theme/components/mobile-theme-provider"

export default function ThemeRoute() {
  const { themeId, preference, mode, setThemeId, setPreference } = useAppTheme()
  const themes = React.useMemo(() => listThemes(), [])

  return (
    <ThemeScreen
      themes={themes}
      activeThemeId={themeId}
      preference={preference}
      resolvedMode={mode}
      onSelectTheme={(nextId) => {
        void setThemeId(nextId)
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

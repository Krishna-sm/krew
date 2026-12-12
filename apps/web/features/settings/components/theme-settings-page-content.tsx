"use client"

import { useTheme } from "@/lib/theme"

import { ThemeSettingsView } from "./theme-settings-view"

export function ThemeSettingsPageContent() {
  const {
    availableThemes,
    themeName,
    theme,
    resolvedTheme,
    customRgb,
    setThemeName,
    setCustomTheme,
    setTheme,
  } = useTheme()

  return (
    <ThemeSettingsView
      themes={availableThemes}
      activeThemeId={themeName}
      preference={theme}
      resolvedMode={resolvedTheme}
      customRgb={customRgb}
      onSelectTheme={setThemeName}
      onApplyCustomTheme={setCustomTheme}
      onSelectPreference={setTheme}
    />
  )
}

"use client"

import { toApiError } from "@krew/infra/api-error"
import { CUSTOM_THEME_ID } from "@krew/ui-shared/themes"
import { toast } from "@krew/ui/components/toast"

import { useTheme } from "@/lib/theme"
import { useAuthSession } from "@/lib/use-auth"

import {
  useCreateCustomThemeMutation,
  useDeleteCustomThemeMutation,
  useUpdateThemePreferenceMutation,
} from "../api/theme-api"
import { ThemeSettingsView } from "./theme-settings-view"

async function runWithErrorToast(action: () => Promise<unknown>) {
  try {
    await action()
  } catch (error) {
    toast.error(toApiError(error).message)
  }
}

export function ThemeSettingsPageContent() {
  const { user } = useAuthSession()
  const {
    availableThemes,
    themeName,
    theme,
    resolvedTheme,
    customRgb,
    savedCustomThemes,
    activeCustomThemeId,
    setThemeName,
    setCustomTheme,
    setTheme,
    selectSavedCustomTheme,
  } = useTheme()

  const updatePreference = useUpdateThemePreferenceMutation()
  const createCustomTheme = useCreateCustomThemeMutation()
  const deleteCustomTheme = useDeleteCustomThemeMutation()

  const persistPreference = (
    nextMode: typeof theme,
    nextThemeId: string,
    nextCustomId: string | null
  ) => {
    if (!user?.id) return
    void runWithErrorToast(() =>
      updatePreference.mutateAsync({
        mode: nextMode,
        themeId: nextThemeId,
        activeCustomThemeId: nextCustomId,
      })
    )
  }

  return (
    <ThemeSettingsView
      themes={availableThemes}
      activeThemeId={themeName}
      activeCustomThemeId={activeCustomThemeId}
      savedCustomThemes={savedCustomThemes}
      preference={theme}
      resolvedMode={resolvedTheme}
      customRgb={customRgb}
      onSelectTheme={(nextThemeId) => {
        setThemeName(nextThemeId)
        persistPreference(theme, nextThemeId, null)
      }}
      onSelectSavedCustomTheme={(customId) => {
        selectSavedCustomTheme(customId)
        persistPreference(theme, CUSTOM_THEME_ID, customId)
      }}
      onApplyCustomTheme={(input) => {
        setCustomTheme({ r: input.r, g: input.g, b: input.b })
        if (!user?.id) return
        void runWithErrorToast(async () => {
          const created = await createCustomTheme.mutateAsync(input)
          await updatePreference.mutateAsync({
            mode: theme,
            themeId: CUSTOM_THEME_ID,
            activeCustomThemeId: created.id,
          })
        })
      }}
      onDeleteCustomTheme={(customId) => {
        if (!user?.id) return
        void runWithErrorToast(() => deleteCustomTheme.mutateAsync(customId))
      }}
      onSelectPreference={(nextMode) => {
        setTheme(nextMode)
        persistPreference(nextMode, themeName, activeCustomThemeId)
      }}
    />
  )
}

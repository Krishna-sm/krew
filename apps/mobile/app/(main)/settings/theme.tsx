import { toApiError } from "@krew/infra/api-error"
import { toast } from "@krew/ui-native/components/toast"
import { CUSTOM_THEME_ID, listThemes } from "@krew/ui-shared/themes"
import { router } from "expo-router"
import * as React from "react"

import { ThemeScreen } from "@/features/settings"
import {
  useCreateCustomThemeMutation,
  useDeleteCustomThemeMutation,
  useUpdateThemePreferenceMutation,
} from "@/features/theme/api/theme-api"
import { useAppTheme } from "@/features/theme/components/mobile-theme-provider"
import { authClient } from "@/lib/auth-client"

async function runWithErrorToast(action: () => Promise<unknown>) {
  try {
    await action()
  } catch (error) {
    toast.error(toApiError(error).message)
  }
}

export default function ThemeRoute() {
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id ?? null
  const {
    themeId,
    activeCustomThemeId,
    savedCustomThemes,
    preference,
    mode,
    customRgb,
    setThemeId,
    setCustomTheme,
    selectSavedCustomTheme,
    setPreference,
  } = useAppTheme()
  const themes = React.useMemo(() => listThemes(), [])

  const updatePreference = useUpdateThemePreferenceMutation()
  const createCustomTheme = useCreateCustomThemeMutation()
  const deleteCustomTheme = useDeleteCustomThemeMutation()

  const persistPreference = (
    nextMode: typeof preference,
    nextThemeId: string,
    nextCustomId: string | null
  ) => {
    if (!userId) return
    void runWithErrorToast(() =>
      updatePreference.mutateAsync({
        mode: nextMode,
        themeId: nextThemeId,
        activeCustomThemeId: nextCustomId,
      })
    )
  }

  return (
    <ThemeScreen
      themes={themes}
      activeThemeId={themeId}
      activeCustomThemeId={activeCustomThemeId}
      savedCustomThemes={savedCustomThemes}
      preference={preference}
      resolvedMode={mode}
      customRgb={customRgb}
      onSelectTheme={(nextId) => {
        void setThemeId(nextId)
        persistPreference(preference, nextId, null)
      }}
      onSelectSavedCustomTheme={(customId) => {
        void selectSavedCustomTheme(customId)
        persistPreference(preference, CUSTOM_THEME_ID, customId)
      }}
      onApplyCustomTheme={(input) => {
        void setCustomTheme({ r: input.r, g: input.g, b: input.b })
        if (!userId) return
        void runWithErrorToast(async () => {
          const created = await createCustomTheme.mutateAsync(input)
          await updatePreference.mutateAsync({
            mode: preference,
            themeId: CUSTOM_THEME_ID,
            activeCustomThemeId: created.id,
          })
        })
      }}
      onDeleteCustomTheme={(customId) => {
        if (!userId) return
        void runWithErrorToast(() => deleteCustomTheme.mutateAsync(customId))
      }}
      onSelectPreference={(nextPref) => {
        void setPreference(nextPref)
        persistPreference(nextPref, themeId, activeCustomThemeId)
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

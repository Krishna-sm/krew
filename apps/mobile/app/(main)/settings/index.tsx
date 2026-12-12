import type { Locale, TranslationKey } from "@krew/locals"
import { useT } from "@krew/locals/client"
import type { ThemePreference } from "@krew/ui-shared/themes"
import { router } from "expo-router"
import * as React from "react"

import { authGateway } from "@/features/auth/lib/auth-gateway"
import { SettingsScreen } from "@/features/settings"
import { LanguageSheet } from "@/features/settings/components/language-sheet"
import { useAppTheme } from "@/features/theme/components/mobile-theme-provider"
import { authClient } from "@/lib/auth-client"

const PREFERENCE_LABEL_KEYS: Record<ThemePreference, TranslationKey> = {
  system: "common.theme.system",
  light: "common.theme.light",
  dark: "common.theme.dark",
}

const PRESET_LABEL_KEYS: Record<string, TranslationKey> = {
  "krew-green": "common.theme.presets.krew-green.label",
  indigo: "common.theme.presets.indigo.label",
}

export default function SettingsRoute() {
  const { t, locale, setLocale } = useT()
  const { data: session } = authClient.useSession()
  const [signingOut, setSigningOut] = React.useState(false)
  const { theme, preference } = useAppTheme()
  const [languageSheetOpen, setLanguageSheetOpen] = React.useState(false)

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authGateway.signOut()
    } finally {
      setSigningOut(false)
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace("/login")
    }
  }

  const handleSelectLanguage = (nextLocale: Locale) => {
    void setLocale(nextLocale)
  }

  const languageLabel =
    locale === "hi" ? t("common.language.hindi") : t("common.language.english")

  const presetLabelKey = PRESET_LABEL_KEYS[theme.id]
  const themeLabel = t("common.theme.activeMode", {
    theme: presetLabelKey ? t(presetLabelKey) : theme.label,
    mode: t(PREFERENCE_LABEL_KEYS[preference]),
  })

  return (
    <>
      <SettingsScreen
        userName={session?.user?.name}
        userEmail={session?.user?.email}
        userPhone={session?.user?.phoneNumber}
        userImage={session?.user?.image}
        themeLabel={themeLabel}
        onThemePress={() => router.push("/settings/theme")}
        languageLabel={languageLabel}
        notificationsLabel={t("common.status.enabled")}
        onLanguagePress={() => setLanguageSheetOpen(true)}
        signingOut={signingOut}
        onSignOut={handleSignOut}
        onBack={() => {
          if (router.canGoBack()) {
            router.back()
          } else {
            router.replace("/(main)/(tabs)/home")
          }
        }}
        onViewProfile={() => router.push("/settings/profile")}
      />

      <LanguageSheet
        open={languageSheetOpen}
        onOpenChange={setLanguageSheetOpen}
        currentLanguage={locale}
        onSelectLanguage={handleSelectLanguage}
      />
    </>
  )
}

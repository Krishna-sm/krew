import type { Locale } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { router } from "expo-router"
import * as React from "react"

import { authGateway } from "@/features/auth/lib/auth-gateway"
import { SettingsScreen } from "@/features/settings"
import { LanguageSheet } from "@/features/settings/components/language-sheet"
import { useAppTheme } from "@/features/theme/components/mobile-theme-provider"
import { authClient } from "@/lib/auth-client"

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

  const modeLabel =
    preference === "dark"
      ? t("common.theme.dark")
      : preference === "light"
        ? t("common.theme.light")
        : t("common.theme.system")

  const themeLabel = t("common.theme.activeMode", {
    theme: theme.label,
    mode: modeLabel,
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

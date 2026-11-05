import { authGateway } from "@/features/auth/lib/auth-gateway"
import { SettingsScreen } from "@/features/settings"
import { LanguageSheet } from "@/features/settings/components/language-sheet"
import {
  restoreThemePreference,
  setThemePreference,
} from "@/features/theme/theme-preference"
import { authClient } from "@/lib/auth-client"
import type { Locale } from "@krew/locals"
import { useT } from "@krew/locals/client"
import { router } from "expo-router"
import * as React from "react"

export default function SettingsRoute() {
  const { t, locale, setLocale } = useT()
  const { data: session } = authClient.useSession()
  const [signingOut, setSigningOut] = React.useState(false)
  const [isDark, setIsDark] = React.useState(false)
  const [languageSheetOpen, setLanguageSheetOpen] = React.useState(false)

  React.useEffect(() => {
    restoreThemePreference()
      .then((preference) => setIsDark(preference === "dark"))
      .catch(() => {})
  }, [])

  const handleThemeToggle = async (checked: boolean) => {
    setIsDark(checked)
    await setThemePreference(checked ? "dark" : "light")
  }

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

  return (
    <>
      <SettingsScreen
        userName={session?.user?.name}
        userEmail={session?.user?.email}
        userPhone={session?.user?.phoneNumber}
        userImage={session?.user?.image}
        isDarkTheme={isDark}
        onThemeToggle={handleThemeToggle}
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

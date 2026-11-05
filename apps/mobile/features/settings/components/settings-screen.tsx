import { BRAND } from "@/lib/brand"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Header } from "@krew/ui-native/components/header"
import { Image } from "@krew/ui-native/components/image"
import { Typography } from "@krew/ui-native/components/typography"
import Constants from "expo-constants"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { SettingsScreenProps } from "../types"
import { ProfileHero } from "./profile-hero"
import { SettingRow } from "./setting-row"
import { SettingSection } from "./setting-section"

const rawAppVersion = Constants.expoConfig?.version ?? ""
const DEFAULT_APP_VERSION = rawAppVersion || undefined

export function SettingsScreen({
  userName,
  userEmail,
  userPhone,
  userImage,
  isDarkTheme = false,
  onThemeToggle,
  languageLabel,
  notificationsLabel,
  appVersion = DEFAULT_APP_VERSION,
  signingOut = false,
  onSignOut,
  onBack,
  onViewProfile,
  onLanguagePress,
  onNotificationsPress,
  testID = "settings-screen",
}: SettingsScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const resolvedLanguageLabel = languageLabel ?? t("common.language.english")
  const resolvedNotificationsLabel =
    notificationsLabel ?? t("common.status.enabled")
  const resolvedVersion = appVersion ?? DEFAULT_APP_VERSION
  const displayVersion = resolvedVersion
    ? resolvedVersion.startsWith("v")
      ? resolvedVersion
      : `v${resolvedVersion}`
    : undefined

  return (
    <View testID={testID} className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none" className="bg-bg">
        {onBack ? (
          <Header.BackButton
            onPress={onBack}
            accessibilityLabel={t("common.actions.back")}
            testID="settings-back-button"
          />
        ) : null}
        <Header.Content>
          <Header.Title alignment="left">
            {t("common.tabs.settings")}
          </Header.Title>
        </Header.Content>
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 8,
          paddingBottom: insets.bottom + 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ProfileHero
          name={userName}
          subtitle={userEmail ?? userPhone}
          image={userImage}
          onPress={onViewProfile}
          testID="settings-profile-hero"
        />

        <View className="mt-6 flex-col gap-6">
          <SettingSection
            title={t("common.settings.preferences")}
            testID="settings-preferences-section"
          >
            <SettingRow
              variant="switch"
              icon="Palette"
              title={t("common.settings.theme")}
              checked={isDarkTheme}
              onCheckedChange={onThemeToggle ?? (() => {})}
              testID="settings-theme-row"
            />
            <SettingRow
              icon="Languages"
              title={t("common.settings.language")}
              value={resolvedLanguageLabel}
              onPress={onLanguagePress}
              testID="settings-language-row"
            />
            <SettingRow
              icon="Bell"
              title={t("common.settings.notifications")}
              value={resolvedNotificationsLabel}
              onPress={onNotificationsPress}
              testID="settings-notifications-row"
            />
          </SettingSection>

          {onSignOut && (
            <Button
              variant="destructive"
              loading={signingOut}
              disabled={signingOut}
              onPress={onSignOut}
              testID="settings-sign-out-button"
              className="mt-6 w-full"
            >
              <Button.Label>{t("auth.actions.signOut")}</Button.Label>
            </Button>
          )}

          {displayVersion ? (
            <View className="mt-4 items-center justify-center gap-1.5">
              <Image
                src={BRAND.splashIcon}
                alt={BRAND.name}
                width={36}
                height={36}
                fit="contain"
                testID="settings-brand-image"
              />
              <Typography
                variant="caption-12"
                color="text-muted"
                testID="settings-app-version"
              >
                {displayVersion}
              </Typography>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </View>
  )
}

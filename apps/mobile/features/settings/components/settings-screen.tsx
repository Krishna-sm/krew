import { BRAND } from "@/lib/brand"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { SettingsScreenProps } from "../types"

const APP_VERSION = "v1.0.0"

export function SettingsScreen({
  onSignOut,
  signingOut = false,
  userName,
  userPhone,
}: SettingsScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  return (
    <ScrollView
      testID="settings-screen"
      className="flex-1 bg-bg"
      contentContainerStyle={{
        paddingHorizontal: 20,
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 96,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View className="mb-6 flex-row items-center justify-between">
        <Typography variant="display-28" color="text">
          {t("common.tabs.settings")}
        </Typography>
      </View>

      <View className="gap-4">
        {(userName || userPhone) && (
          <Card padding="md">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-chip bg-brand-soft">
                <Icon name="User" size={20} color="brand-text" />
              </View>
              <View className="flex-1">
                {userName && (
                  <Typography variant="body-14-medium" color="text">
                    {userName}
                  </Typography>
                )}
                {userPhone && (
                  <Typography variant="caption-12" color="text-muted">
                    {userPhone}
                  </Typography>
                )}
              </View>
            </View>
          </Card>
        )}

        <Card padding="md">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-chip bg-surface">
                <Icon name="Info" size={20} color="text-muted" />
              </View>
              <View>
                <Typography variant="body-14-medium" color="text">
                  {BRAND.name}
                </Typography>
                <Typography variant="caption-12" color="text-muted">
                  {APP_VERSION}
                </Typography>
              </View>
            </View>
          </View>
        </Card>

        {onSignOut && (
          <Button
            variant="destructive"
            loading={signingOut}
            disabled={signingOut}
            onPress={onSignOut}
            testID="settings-sign-out-button"
            className="mt-4"
          >
            <Button.Label>{t("auth.actions.signOut")}</Button.Label>
          </Button>
        )}
      </View>
    </ScrollView>
  )
}

import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import type { ReportingManagerScreenProps } from "../types"

export function ReportingManagerScreen({
  manager,
  isLoading = false,
  onBack,
  testID = "reporting-manager-screen",
}: ReportingManagerScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  return (
    <View testID={testID} className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none" className="bg-bg">
        {onBack ? (
          <Header.BackButton
            onPress={onBack}
            accessibilityLabel={t("common.actions.back")}
            testID="reporting-manager-back-button"
          />
        ) : (
          <View className="h-10 w-10" />
        )}
        <Header.Content>
          <Header.Title alignment="center">
            {t("common.profile.reportingManager")}
          </Header.Title>
        </Header.Content>
        <View className="h-10 w-10" />
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: 16,
          paddingBottom: insets.bottom + 40,
          gap: 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View className="gap-4" testID={`${testID}-loading`}>
            <Skeleton className="h-24 w-full rounded-card" />
            <Skeleton className="h-44 w-full rounded-card" />
          </View>
        ) : manager === null ? (
          <Card padding="lg" testID={`${testID}-empty`}>
            <View className="items-center gap-3 py-4">
              <View className="h-12 w-12 items-center justify-center rounded-chip border border-border bg-surface">
                <Icon name="Users" size={24} color="brand-text" />
              </View>
              <Typography
                variant="subhead-16"
                color="text"
                className="text-center font-semibold"
              >
                {t("common.profile.reportingManager")}
              </Typography>
              <Typography
                variant="body-14"
                color="text-muted"
                className="text-center"
              >
                {t("common.profile.noReportingManager")}
              </Typography>
            </View>
          </Card>
        ) : (
          <>
            <Card padding="md">
              <View className="flex-row items-center gap-3.5">
                <Avatar size="lg" name={manager.name} decorative />
                <View className="flex-1 justify-center">
                  <Typography
                    variant="heading-20"
                    color="text"
                    className="font-semibold"
                    numberOfLines={1}
                    testID={`${testID}-name`}
                  >
                    {manager.name}
                  </Typography>
                  <Typography
                    variant="body-14"
                    color="text-muted"
                    className="mt-0.5"
                    numberOfLines={1}
                    testID={`${testID}-designation`}
                  >
                    {manager.designation ?? t("common.profile.noDesignation")}
                  </Typography>
                </View>
              </View>
            </Card>

            <Card padding="md" testID={`${testID}-details`}>
              <Card.Content className="gap-4">
                {[
                  {
                    label: t("common.profile.designation"),
                    value:
                      manager.designation ?? t("common.profile.noDesignation"),
                    rowTestId: `${testID}-detail-designation`,
                  },
                  {
                    label: t("common.profile.department"),
                    value:
                      manager.department ?? t("common.profile.noDepartment"),
                    rowTestId: `${testID}-department`,
                  },
                  {
                    label: t("common.profile.email"),
                    value: manager.email,
                    rowTestId: `${testID}-email`,
                  },
                  {
                    label: t("common.profile.phone"),
                    value: manager.phoneNumber,
                    rowTestId: `${testID}-phone`,
                  },
                ].map((row) => (
                  <View key={row.rowTestId}>
                    <Typography variant="caption-12" color="text-muted">
                      {row.label}
                    </Typography>
                    <Typography
                      variant="body-14-medium"
                      color="text"
                      className="mt-0.5"
                      testID={row.rowTestId}
                    >
                      {row.value}
                    </Typography>
                  </View>
                ))}
              </Card.Content>
            </Card>
          </>
        )}
      </ScrollView>
    </View>
  )
}

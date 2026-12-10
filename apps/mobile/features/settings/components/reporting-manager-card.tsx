import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import type { ReportingManagerCardProps } from "../types"

export function ReportingManagerCard({
  manager,
  isLoading = false,
  onPress,
  testID = "profile-reporting-manager-card",
}: ReportingManagerCardProps) {
  const { t } = useT()

  const summaryText = manager
    ? [manager.name, manager.designation].filter(Boolean).join(" · ")
    : t("common.profile.noReportingManager")

  const content = (
    <View className="w-full flex-row items-center gap-3">
      <View className="h-10 w-10 items-center justify-center rounded-chip border border-border bg-surface">
        <Icon name="Users" size={20} color="brand-text" />
      </View>
      <View className="flex-1">
        <Typography variant="body-14-medium" color="text">
          {t("common.profile.reportingManager")}
        </Typography>
        {isLoading ? (
          <Skeleton
            variant="text"
            className="mt-1 h-3.5 w-36"
            testID={`${testID}-loading`}
          />
        ) : (
          <Typography
            variant="caption-12"
            color="text-muted"
            numberOfLines={1}
            testID={manager ? `${testID}-summary` : `${testID}-empty`}
          >
            {summaryText}
          </Typography>
        )}
      </View>
      <Icon name="ChevronRight" size={18} color="text-muted" />
    </View>
  )

  if (onPress) {
    return (
      <Button
        variant="secondary"
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={`${t("common.profile.reportingManager")}, ${
          isLoading ? t("common.status.loading") : summaryText
        }`}
        testID={testID}
        className="h-auto w-full flex-col items-stretch justify-start rounded-card p-4 shadow-none"
      >
        {content}
      </Button>
    )
  }

  return (
    <Card padding="md" className="w-full" testID={testID}>
      {content}
    </Card>
  )
}

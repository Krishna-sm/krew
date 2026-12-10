import type { UpcomingHoliday } from "@krew/contracts-holiday"
import { formatDisplayDate } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { View } from "react-native"

import { HasPermission } from "@/lib/access-control"

import { useUpcomingHolidaysQuery } from "../api"

export interface UpcomingHolidayCardProps {
  testID?: string
  holiday?: UpcomingHoliday | null
  isLoading?: boolean
  onPress?: () => void
}

function UpcomingHolidayCardInner({
  testID = "upcoming-holiday-card",
  holiday: externalHoliday,
  isLoading: externalLoading,
  onPress,
}: UpcomingHolidayCardProps) {
  const { t } = useT()
  const shouldFetch =
    externalHoliday === undefined && externalLoading === undefined
  const query = useUpcomingHolidaysQuery(1, shouldFetch)

  const loading = externalLoading ?? query.isLoading
  const nextHoliday =
    externalHoliday !== undefined ? externalHoliday : (query.data?.[0] ?? null)

  const handlePress = () => {
    if (onPress) {
      onPress()
      return
    }
    router.push("/holidays" as never)
  }

  if (loading) {
    return (
      <View className="mt-4">
        <Skeleton variant="rectangular" height={112} radius="card" />
      </View>
    )
  }

  const countdownLabel = nextHoliday
    ? nextHoliday.daysUntil === 0
      ? t("holiday.mobile.todayCountdown")
      : nextHoliday.daysUntil === 1
        ? t("holiday.mobile.tomorrowCountdown")
        : t("holiday.mobile.inDaysCountdown", {
            days: nextHoliday.daysUntil,
          })
    : null

  return (
    <View testID={testID} className="mt-4">
      <Button
        variant="ghost"
        accessibilityRole="link"
        accessibilityLabel={t("holiday.mobile.upcomingTitle")}
        onPress={handlePress}
        testID={`${testID}-link`}
        className="h-auto w-full items-stretch p-0"
      >
        <Card padding="md" className="w-full gap-2">
          <View className="flex-row items-center justify-between gap-2">
            <View className="flex-row items-center gap-2">
              <View className="h-8 w-8 items-center justify-center rounded-chip bg-status-pending-bg">
                <Icon name="CalendarCheck" size={18} color="status-pending" />
              </View>
              <Typography variant="caption-12-medium" color="text-muted">
                {t("holiday.mobile.upcomingTitle")}
              </Typography>
            </View>

            {countdownLabel ? (
              <Badge variant="warning" label={countdownLabel} />
            ) : (
              <Icon name="ChevronRight" size={18} color="text-muted" />
            )}
          </View>

          {nextHoliday ? (
            <View className="gap-1">
              <View className="flex-row items-center justify-between gap-2">
                <Typography
                  variant="subhead-16"
                  color="text"
                  numberOfLines={1}
                  className="flex-1 font-semibold"
                >
                  {nextHoliday.name}
                </Typography>
                <Typography variant="caption-12-medium" color="brand-text">
                  {formatDisplayDate(nextHoliday.date)}
                </Typography>
              </View>
              <Typography
                variant="caption-12"
                color="text-muted"
                numberOfLines={2}
              >
                {nextHoliday.reason}
              </Typography>
            </View>
          ) : (
            <Typography variant="body-14" color="text-muted">
              {t("holiday.mobile.noUpcoming")}
            </Typography>
          )}
        </Card>
      </Button>
    </View>
  )
}

export function UpcomingHolidayCard(props: UpcomingHolidayCardProps) {
  return (
    <HasPermission resource="holidays" action="view" fallback={null}>
      <UpcomingHolidayCardInner {...props} />
    </HasPermission>
  )
}

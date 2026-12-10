import type {
  HolidayResponse,
  RestrictedHolidayPoolResponse,
} from "@krew/contracts-holiday"
import { toApiError } from "@krew/infra/api-error"
import { formatDisplayDate, localToday } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Chip } from "@krew/ui-native/components/chip"
import { EmptyState } from "@krew/ui-native/components/empty-state"
import { Header } from "@krew/ui-native/components/header"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import * as React from "react"
import { RefreshControl, ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import {
  useHolidayCalendarsQuery,
  useHolidaysByCalendarQuery,
  useRestrictedHolidayPoolQuery,
  useToggleRestrictedHolidayMutation,
} from "../api"

export interface HolidayDirectoryScreenProps {
  holidaysOverride?: HolidayResponse[]
  restrictedPoolOverride?: RestrictedHolidayPoolResponse
  isLoadingOverride?: boolean
}

export function HolidayDirectoryScreen({
  holidaysOverride,
  restrictedPoolOverride,
  isLoadingOverride,
}: HolidayDirectoryScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const currentYear = React.useMemo(() => Number(localToday().slice(0, 4)), [])
  const [filterMode, setFilterMode] = React.useState<"all" | "restricted">(
    "all"
  )

  const calendarsQuery = useHolidayCalendarsQuery(currentYear)
  const defaultCalendar = React.useMemo(() => {
    const list = calendarsQuery.data ?? []
    return list.find((c) => c.isDefault) ?? list[0]
  }, [calendarsQuery.data])

  const holidaysQuery = useHolidaysByCalendarQuery(
    holidaysOverride ? undefined : defaultCalendar?.id
  )
  const poolQuery = useRestrictedHolidayPoolQuery(currentYear)
  const toggleMutation = useToggleRestrictedHolidayMutation()

  const holidays = holidaysOverride ?? holidaysQuery.data ?? []
  const pool = restrictedPoolOverride ?? poolQuery.data
  const loading =
    isLoadingOverride ??
    (calendarsQuery.isLoading || holidaysQuery.isLoading || poolQuery.isLoading)

  const filteredHolidays = React.useMemo(() => {
    if (filterMode === "restricted") {
      return holidays.filter((h) => h.isOptional)
    }
    return holidays
  }, [holidays, filterMode])

  const handleToggleRestricted = async (item: HolidayResponse) => {
    try {
      await toggleMutation.mutateAsync({
        holidayId: item.id,
        selected: item.isSelectedByUser,
      })
      toast.success(t("holiday.mobile.selectionSaved"))
    } catch (error) {
      toast.error(toApiError(error).message)
    }
  }

  return (
    <View testID="holiday-directory-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top}>
        <Header.BackButton
          onPress={() => {
            if (router.canGoBack()) {
              router.back()
            } else {
              router.replace("/(main)/(tabs)/home")
            }
          }}
        />
        <Header.Content>
          <Header.Title>{t("holiday.mobile.directoryTitle")}</Header.Title>
        </Header.Content>
      </Header>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: Math.max(insets.bottom, 16) + 24,
        }}
        refreshControl={
          <RefreshControl
            refreshing={holidaysQuery.isRefetching || poolQuery.isRefetching}
            onRefresh={() => {
              void holidaysQuery.refetch()
              void poolQuery.refetch()
            }}
          />
        }
      >
        <Typography variant="body-14" color="text-muted">
          {t("holiday.mobile.directorySubtitle", { year: currentYear })}
        </Typography>

        {pool && (
          <Card padding="md" className="mt-4 gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <Typography variant="subhead-16" color="text">
                {t("holiday.mobile.restrictedTitle")}
              </Typography>
              <Badge
                variant={pool.remainingCount > 0 ? "info" : "success"}
                label={`${pool.usedCount}/${pool.quota}`}
              />
            </View>
            <Typography variant="caption-12" color="text-muted">
              {t("holiday.mobile.quotaProgress", {
                used: pool.usedCount,
                quota: pool.quota,
              })}
            </Typography>
          </Card>
        )}

        <View className="mt-4 flex-row gap-2">
          <Chip
            variant="filter"
            size="sm"
            selected={filterMode === "all"}
            label={t("holiday.mobile.directoryTitle")}
            onPress={() => setFilterMode("all")}
          />
          <Chip
            variant="filter"
            size="sm"
            selected={filterMode === "restricted"}
            label={t("holiday.mobile.restrictedTitle")}
            onPress={() => setFilterMode("restricted")}
          />
        </View>

        {loading ? (
          <View className="mt-4 gap-3">
            <Skeleton variant="rectangular" height={100} radius="card" />
            <Skeleton variant="rectangular" height={100} radius="card" />
            <Skeleton variant="rectangular" height={100} radius="card" />
          </View>
        ) : filteredHolidays.length === 0 ? (
          <View className="mt-4">
            <EmptyState
              media="empty"
              title={t("holiday.calendar.emptyTitle")}
              description={t("holiday.calendar.emptyDescription")}
            />
          </View>
        ) : (
          <View className="mt-4 gap-3">
            {filteredHolidays.map((item) => (
              <Card key={item.id} padding="md" className="gap-2">
                <View className="flex-row items-start justify-between gap-2">
                  <View className="flex-1 gap-0.5">
                    <Typography
                      variant="subhead-16"
                      color="text"
                      className="font-semibold"
                    >
                      {item.name}
                    </Typography>
                    <Typography variant="caption-12-medium" color="brand-text">
                      {formatDisplayDate(item.date)}
                    </Typography>
                  </View>

                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <Badge variant="neutral" label={item.category} />
                    <Badge
                      variant={item.isOptional ? "info" : "success"}
                      label={
                        item.isOptional
                          ? t("holiday.table.restricted")
                          : t("holiday.table.mandatory")
                      }
                    />
                  </View>
                </View>

                <Typography variant="body-14" color="text-muted">
                  {item.reason}
                </Typography>

                {item.isOptional && (
                  <View className="mt-1 flex-row items-center justify-end">
                    <Button
                      size="sm"
                      variant={item.isSelectedByUser ? "primary" : "secondary"}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: item.isSelectedByUser }}
                      disabled={toggleMutation.isPending}
                      onPress={() => void handleToggleRestricted(item)}
                      testID={`rh-toggle-${item.id}`}
                    >
                      {item.isSelectedByUser
                        ? t("holiday.mobile.selectedOption")
                        : t("holiday.mobile.selectOption")}
                    </Button>
                  </View>
                )}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  )
}

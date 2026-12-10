import type {
  HolidayResponse,
  RestrictedHolidayPoolResponse,
} from "@krew/contracts-holiday"
import { isAbortError, toApiError } from "@krew/infra/api-error"
import { formatDisplayDate, localToday } from "@krew/infra/date"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Chip } from "@krew/ui-native/components/chip"
import { EmptyState } from "@krew/ui-native/components/empty-state"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Search } from "@krew/ui-native/components/search"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import * as React from "react"
import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { HasPermission, usePermissions } from "@/lib/access-control"

import {
  useHolidayCalendarsQuery,
  useHolidaysByCalendarQuery,
  useRestrictedHolidayPoolQuery,
  useToggleRestrictedHolidayMutation,
} from "../api"
import { DeleteHolidayAlert } from "./delete-holiday-alert"
import { HolidayActionMenu } from "./holiday-action-menu"
import { HolidayFormSheet } from "./holiday-form-sheet"

const fabStyles = StyleSheet.create({
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 0,
    paddingVertical: 0,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
})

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
  const { hasPermission } = usePermissions()
  const currentYear = React.useMemo(() => Number(localToday().slice(0, 4)), [])
  const [filterMode, setFilterMode] = React.useState<"all" | "restricted">(
    "all"
  )
  const [search, setSearch] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")
  const [formOpen, setFormOpen] = React.useState(false)
  const [editingHoliday, setEditingHoliday] =
    React.useState<HolidayResponse | null>(null)
  const [deletingHoliday, setDeletingHoliday] =
    React.useState<HolidayResponse | null>(null)

  const calendarsQuery = useHolidayCalendarsQuery(currentYear)
  const defaultCalendar = React.useMemo(() => {
    const list = calendarsQuery.data ?? []
    return list.find((c) => c.isDefault) ?? list[0]
  }, [calendarsQuery.data])

  React.useEffect(() => {
    const trimmed = search.trim()
    if (!trimmed) {
      setDebouncedSearch("")
      return
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const holidaysQuery = useHolidaysByCalendarQuery(
    holidaysOverride ? undefined : defaultCalendar?.id,
    { search: debouncedSearch || undefined }
  )
  const poolQuery = useRestrictedHolidayPoolQuery(currentYear)
  const toggleMutation = useToggleRestrictedHolidayMutation()

  const holidays = holidaysOverride ?? holidaysQuery.data ?? []
  const pool = restrictedPoolOverride ?? poolQuery.data
  const loading =
    isLoadingOverride ??
    (calendarsQuery.isLoading || holidaysQuery.isLoading || poolQuery.isLoading)

  const filteredHolidays = React.useMemo(() => {
    let list = holidays
    if (filterMode === "restricted") {
      list = list.filter((h) => h.isOptional)
    }
    if (holidaysOverride && debouncedSearch) {
      const q = debouncedSearch.toLowerCase()
      list = list.filter((h) =>
        [h.name, h.code, h.category, h.reason]
          .join(" ")
          .toLowerCase()
          .includes(q)
      )
    }
    return list
  }, [holidays, filterMode, holidaysOverride, debouncedSearch])

  const handleToggleRestricted = async (item: HolidayResponse) => {
    try {
      await toggleMutation.mutateAsync({
        holidayId: item.id,
        selected: item.isSelectedByUser,
      })
      toast.success(t("holiday.mobile.selectionSaved"))
    } catch (error) {
      if (isAbortError(error)) return
      toast.error(toApiError(error).message)
    }
  }

  const handleOpenCreate = () => {
    setEditingHoliday(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (item: HolidayResponse) => {
    setEditingHoliday(item)
    setFormOpen(true)
  }

  const canCreate = hasPermission("holidays", "create")
  const searchPlaceholder = t("common.search.placeholder", {
    resource: t("holiday.pluralName"),
  })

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

      <View className="px-4 pt-3 pb-1">
        <Search
          value={search}
          onChangeText={setSearch}
          onClear={() => {
            setSearch("")
            setDebouncedSearch("")
          }}
          placeholder={searchPlaceholder}
          accessibilityLabel={searchPlaceholder}
          clearLabel={t("common.search.clear")}
          resultsLabel={t("common.search.resultsFor", {
            query: search.trim(),
          })}
          testID="holidays-search"
        />
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: Math.max(insets.bottom, 16) + 96,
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
              action={
                canCreate
                  ? {
                      children: t("common.actions.create"),
                      onPress: handleOpenCreate,
                      variant: "primary",
                    }
                  : undefined
              }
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
                    <HolidayActionMenu
                      holiday={item}
                      onEditPress={handleOpenEdit}
                      onDeletePress={setDeletingHoliday}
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

      <HasPermission resource="holidays" action="create" fallback={null}>
        <Button
          variant="primary"
          size="md"
          onPress={handleOpenCreate}
          accessibilityLabel={t("holiday.modal.createTitle")}
          testID="holidays-create-fab"
          className="items-center justify-center rounded-full bg-brand-strong p-0"
          style={[
            fabStyles.fab,
            {
              position: "absolute",
              right: 16,
              bottom: Math.max(insets.bottom, 16) + 16,
            },
          ]}
        >
          <Icon name="Plus" size={24} color="surface" />
        </Button>
      </HasPermission>

      <HolidayFormSheet
        open={formOpen}
        onOpenChange={setFormOpen}
        calendarId={defaultCalendar?.id}
        year={currentYear}
        holiday={editingHoliday}
      />

      <DeleteHolidayAlert
        open={Boolean(deletingHoliday)}
        onOpenChange={(open) => {
          if (!open) setDeletingHoliday(null)
        }}
        holiday={deletingHoliday}
      />
    </View>
  )
}

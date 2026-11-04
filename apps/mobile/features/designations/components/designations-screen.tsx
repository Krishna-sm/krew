import {
  FilterChip,
  FloatingActionButton,
  useDepartmentQuery,
} from "@/features/departments"
import { HasPermission } from "@/lib/access-control"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { EmptyState } from "@krew/ui-native/components/empty-state"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { FlatList, RefreshControl, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useDesignationsScreen } from "../hooks/use-designations-screen"
import { ArchiveDesignationSheet } from "./archive-designation-sheet"
import { CreateDesignationSheet } from "./create-designation-sheet"
import { DesignationActionSheet } from "./designation-action-sheet"
import { DesignationFormSheet } from "./designation-form-sheet"
import { RestoreDesignationAlert } from "./restore-designation-alert"

export interface DesignationsScreenProps {
  departmentSlug?: string
  onCreatePress?: () => void
  onDesignationPress?: (designation: DesignationSummaryResponse) => void
  onDesignationActionsPress?: (designation: DesignationSummaryResponse) => void
  onEditPress?: (designation: DesignationSummaryResponse) => void
  onArchivePress?: (designation: DesignationSummaryResponse) => void
  onRestorePress?: (designation: DesignationSummaryResponse) => void
}

export function DesignationsScreen({
  departmentSlug,
  onCreatePress,
  onDesignationPress,
  onDesignationActionsPress,
  onEditPress,
  onArchivePress,
  onRestorePress,
}: DesignationsScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  const {
    data: department,
    isLoading: isDepartmentLoading,
    isError: isDepartmentError,
  } = useDepartmentQuery(departmentSlug ?? "", Boolean(departmentSlug))

  const {
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    actionSheetOpen,
    setActionSheetOpen,
    archiveOpen,
    setArchiveOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    selectedDesignation,
    statusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    handleCreatePress,
    handleDesignationActionsPress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    designations,
    allActiveDesignations,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useDesignationsScreen({
    onCreatePress,
    onDesignationPress,
    onDesignationActionsPress,
    onEditPress,
    onArchivePress,
    onRestorePress,
  })

  const renderItem = ({ item }: { item: DesignationSummaryResponse }) => {
    const memberCount = item.headcount ?? 0
    const countText = `${memberCount} ${memberCount === 1 ? t("designation.table.employee") : t("designation.table.employeesPlural")}`
    const isArchived = Boolean(item.archivedAt) || statusTab === "archived"

    return (
      <View
        testID={`designation-item-${item.id}`}
        className="w-full flex-col items-stretch justify-start rounded-card p-4 bg-surface shadow-none mb-3"
      >
        <View className="w-full flex-row items-center justify-between">
          <Typography
            variant="subhead-16"
            color="text"
            numberOfLines={1}
            className="flex-1 font-semibold capitalize pr-2"
          >
            {item.name}
          </Typography>

          {isArchived ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 min-h-0 p-0 -mr-2 -my-1 rounded-chip items-center justify-center"
              accessibilityLabel={t("designation.actions.unarchive")}
              testID={`designation-restore-${item.id}`}
              onPress={() => handleRestorePress(item)}
            >
              <Icon name="ArrowsClockwise" size={20} color="text-muted" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 min-h-0 p-0 -mr-2 -my-1 rounded-chip items-center justify-center"
              accessibilityLabel={t("designation.table.actions")}
              testID={`designation-actions-${item.id}`}
              onPress={() => handleDesignationActionsPress(item)}
            >
              <Icon name="DotsThreeVertical" size={20} color="text-muted" />
            </Button>
          )}
        </View>

        <View className="w-full mt-2 flex-row items-center justify-between">
          <View className="flex-1 pr-2">
            {item.description ? (
              <Typography
                variant="caption-12"
                color="text-muted"
                numberOfLines={1}
              >
                {item.description}
              </Typography>
            ) : null}
          </View>

          <Badge variant="neutral">
            <Badge.Label>{countText}</Badge.Label>
          </Badge>
        </View>
      </View>
    )
  }

  if (departmentSlug && isDepartmentLoading) {
    return (
      <View testID="department-loading-state" className="flex-1 bg-bg">
        <Header topInset={insets.top} background="none">
          <Header.BackButton
            onPress={() => router.back()}
            testID="designations-loading-back-btn"
          />
          <Header.Content>
            <Header.Title>{t("department.title")}</Header.Title>
          </Header.Content>
        </Header>
        <View className="flex-1 p-4 gap-3">
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </View>
      </View>
    )
  }

  if (departmentSlug && (isDepartmentError || !department)) {
    return (
      <View testID="department-not-found-state" className="flex-1 bg-bg">
        <Header topInset={insets.top} background="none">
          <Header.BackButton
            onPress={() => router.back()}
            testID="designations-not-found-back-btn"
          />
          <Header.Content>
            <Header.Title>{t("department.title")}</Header.Title>
          </Header.Content>
        </Header>
        <View className="flex-1 items-center justify-center p-4">
          <EmptyState
            variant="transparent"
            media="not-found"
            title={t("department.notFound.title")}
            description={t("department.notFound.description")}
            action={{
              children: t("department.notFound.back"),
              onPress: () => router.replace("/departments"),
              testID: "back-to-departments-btn",
            }}
          />
        </View>
      </View>
    )
  }

  return (
    <View testID="designations-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none">
        <Header.BackButton
          onPress={() => {
            if (searchOpen) {
              handleCloseSearch()
            } else {
              router.back()
            }
          }}
          testID="designations-back-button"
        />

        <Header.Content>
          {searchOpen ? (
            <Header.Search
              value={search}
              onChangeText={setSearch}
              placeholder={t("designation.searchPlaceholder")}
              onClose={handleCloseSearch}
              autoFocus
              testID="designations-search-input"
            />
          ) : (
            <Header.Title>{t("designation.title")}</Header.Title>
          )}
        </Header.Content>

        <Header.Actions>
          {!searchOpen ? (
            <Header.Action
              icon="Search"
              accessibilityLabel={t("designation.searchPlaceholder")}
              onPress={() => setSearchOpen(true)}
              testID="designations-search-toggle"
            />
          ) : null}
        </Header.Actions>
      </Header>

      <View className="flex-row items-center px-4 py-2">
        <FilterChip
          label={t("designation.status.archived")}
          selected={statusTab === "archived"}
          onPress={toggleStatusTab}
          testID="designations-filter-archived"
        />
      </View>

      {isLoading ? (
        <View
          testID="designations-loading-skeletons"
          className="flex-1 p-4 gap-3"
        >
          {[1, 2, 3, 4].map((i) => (
            <View
              key={i}
              className="p-4 rounded-card border border-border bg-surface gap-3"
            >
              <Skeleton className="h-5 w-3/4 rounded-md" />
              <Skeleton className="h-3 w-1/2 rounded-md" />
              <View className="flex-row justify-between pt-2">
                <Skeleton className="h-4 w-1/4 rounded-md" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </View>
            </View>
          ))}
        </View>
      ) : error ? (
        <View
          testID="designations-error-state"
          className="flex-1 items-center justify-center p-6 gap-3"
        >
          <Icon name="WarningCircle" size={32} color="status-rejected" />
          <Typography
            variant="body-14"
            color="text-muted"
            className="text-center"
          >
            {t("designation.toast.archiveFailed")}
          </Typography>
          <Button
            variant="secondary"
            size="sm"
            onPress={() => refetch()}
            testID="designations-retry-button"
          >
            <Button.Label>{t("designation.actions.clearSearch")}</Button.Label>
          </Button>
        </View>
      ) : designations.length === 0 ? (
        <View
          testID="designations-empty-state"
          className="flex-1 items-center justify-center p-6 gap-2"
        >
          <Typography
            variant="subhead-16"
            color="text"
            className="font-semibold text-center"
          >
            {t("designation.empty.title")}
          </Typography>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="text-center max-w-[280px]"
          >
            {t("designation.empty.description")}
          </Typography>
        </View>
      ) : (
        <FlatList
          data={designations}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerClassName="p-4 pb-24"
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => void refetch()}
            />
          }
          testID="designations-list"
        />
      )}

      <HasPermission resource="designations" action="create" fallback={null}>
        <View
          className="absolute right-4"
          style={{ bottom: Math.max(insets.bottom, 16) + 16 }}
        >
          <FloatingActionButton
            onPress={handleCreatePress}
            accessibilityLabel={t("designation.actions.add")}
            testID="designations-create-fab"
          />
        </View>
      </HasPermission>

      <CreateDesignationSheet open={createOpen} onOpenChange={setCreateOpen} />

      <DesignationFormSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        designation={selectedDesignation}
      />

      <DesignationActionSheet
        open={actionSheetOpen}
        onOpenChange={setActionSheetOpen}
        designation={selectedDesignation}
        onEditPress={handleEditPress}
        onArchivePress={handleArchivePress}
      />

      <ArchiveDesignationSheet
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        designation={selectedDesignation}
        allDesignations={allActiveDesignations}
      />

      <RestoreDesignationAlert
        open={restoreAlertOpen}
        onOpenChange={setRestoreAlertOpen}
        designation={selectedDesignation}
      />
    </View>
  )
}

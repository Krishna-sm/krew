import { HasPermission, usePermissions } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { FlatList, RefreshControl, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useDepartmentsScreen } from "../hooks/use-departments-screen"
import type { DepartmentSummaryResponse } from "../types"
import { ArchiveDepartmentSheet } from "./archive-department-sheet"
import { CreateDepartmentSheet } from "./create-department-sheet"
import { DepartmentActionSheet } from "./department-action-sheet"
import { DepartmentFormSheet } from "./department-form-sheet"
import { FilterChip } from "./filter-chip"
import { FloatingActionButton } from "./floating-action-button"
import { RestoreDepartmentAlert } from "./restore-department-alert"

export interface DepartmentsScreenProps {
  onCreatePress?: () => void
  onDepartmentPress?: (department: DepartmentSummaryResponse) => void
  onDepartmentActionsPress?: (department: DepartmentSummaryResponse) => void
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
  onRestorePress?: (department: DepartmentSummaryResponse) => void
}

export function DepartmentsScreen({
  onCreatePress,
  onDepartmentPress,
  onDepartmentActionsPress,
  onEditPress,
  onArchivePress,
  onRestorePress,
}: DepartmentsScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { hasPermission } = usePermissions()
  const canViewDesignations = hasPermission("designations", "view")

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
    selectedDepartment,
    statusTab,
    toggleStatusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    handleCreatePress,
    handleDepartmentActionsPress,
    handleEditPress,
    handleArchivePress,
    handleRestorePress,
    departments,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useDepartmentsScreen({
    onCreatePress,
    onDepartmentPress,
    onDepartmentActionsPress,
    onEditPress,
    onArchivePress,
    onRestorePress,
  })

  const renderItem = ({ item }: { item: DepartmentSummaryResponse }) => {
    const memberCount = item.memberCount ?? 0
    const countText = `${memberCount} ${memberCount === 1 ? t("department.table.member") : t("department.table.membersPlural")}`
    const isArchived = Boolean(item.archivedAt) || statusTab === "archived"

    const handleCardPress = () => {
      if (onDepartmentPress) {
        onDepartmentPress(item)
        return
      }
      if (canViewDesignations) {
        router.push(`/departments/${item.slug}`)
      }
    }

    return (
      <Button
        variant="secondary"
        onPress={handleCardPress}
        testID={`department-item-${item.id}`}
        className="w-full flex-col items-stretch justify-start rounded-card p-4 shadow-none mb-3"
      >
        <View className="w-full flex-row items-center justify-between">
          <Typography
            variant="subhead-16"
            color="text"
            numberOfLines={1}
            className="flex-1 pr-2"
          >
            {item.name}
          </Typography>

          {isArchived ? (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 min-h-0 p-0 -mr-2 -my-1 rounded-chip items-center justify-center"
              accessibilityLabel={t("department.actions.unarchive")}
              testID={`department-restore-${item.id}`}
              onPress={(e) => {
                e?.stopPropagation?.()
                handleRestorePress(item)
              }}
            >
              <Icon name="ArrowsClockwise" size={20} color="text-muted" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 min-h-0 p-0 -mr-2 -my-1 rounded-chip items-center justify-center"
              accessibilityLabel={t("department.table.actions")}
              testID={`department-actions-${item.id}`}
              onPress={(e) => {
                e?.stopPropagation?.()
                handleDepartmentActionsPress(item)
              }}
            >
              <Icon name="DotsThreeVertical" size={20} color="text-muted" />
            </Button>
          )}
        </View>

        <View className="w-full mt-2 flex-row items-center justify-between">
          <View className="flex-1 flex-row items-center gap-2 pr-2">
            <Typography variant="caption-12-medium" color="text-muted">
              {item.code}
            </Typography>
            {item.lead?.name ? (
              <>
                <View className="h-1 w-1 rounded-full bg-border" />
                <Typography
                  variant="caption-12"
                  color="text-muted"
                  numberOfLines={1}
                >
                  {item.lead.name}
                </Typography>
              </>
            ) : null}
          </View>

          <Badge variant="neutral">
            <Badge.Label>{countText}</Badge.Label>
          </Badge>
        </View>
      </Button>
    )
  }

  return (
    <View testID="departments-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none">
        <Header.BackButton
          onPress={() => {
            if (searchOpen) {
              handleCloseSearch()
            } else {
              router.back()
            }
          }}
          testID="departments-back-button"
        />

        <Header.Content>
          {searchOpen ? (
            <Header.Search
              value={search}
              onChangeText={setSearch}
              placeholder={t("department.searchPlaceholder")}
              onClose={handleCloseSearch}
              autoFocus
              testID="departments-search-input"
            />
          ) : (
            <Header.Title>{t("department.title")}</Header.Title>
          )}
        </Header.Content>

        <Header.Actions>
          {!searchOpen ? (
            <Header.Action
              icon="Search"
              accessibilityLabel={t("department.searchPlaceholder")}
              onPress={() => setSearchOpen(true)}
              testID="departments-search-toggle"
            />
          ) : null}
        </Header.Actions>
      </Header>

      {/* Filter chips (aligned with header px-4) */}
      <View className="flex-row items-center px-4 py-2">
        <FilterChip
          label={t("department.status.archived")}
          selected={statusTab === "archived"}
          onPress={toggleStatusTab}
          testID="departments-filter-archived"
        />
      </View>

      {/* Body */}
      {isLoading ? (
        <View
          className="px-4 py-3 gap-3"
          testID="departments-loading-skeletons"
        >
          <Skeleton
            variant="rectangular"
            height={88}
            className="rounded-card"
          />
          <Skeleton
            variant="rectangular"
            height={88}
            className="rounded-card"
          />
          <Skeleton
            variant="rectangular"
            height={88}
            className="rounded-card"
          />
        </View>
      ) : error ? (
        <View
          className="flex-1 items-center justify-center px-4 py-6"
          testID="departments-error-state"
        >
          <Typography variant="heading-20" color="text">
            {t("common.status.error")}
          </Typography>
          <Typography
            variant="body-14"
            color="text-muted"
            className="mt-1 text-center"
          >
            {error instanceof Error
              ? error.message
              : t("department.empty.description")}
          </Typography>
          <Button
            variant="primary"
            size="md"
            onPress={() => refetch()}
            className="mt-6"
            testID="departments-retry-button"
          >
            <Button.Label>{t("common.actions.retry")}</Button.Label>
          </Button>
        </View>
      ) : departments.length === 0 ? (
        <View
          className="flex-1 items-center justify-center px-4 py-6"
          testID="departments-empty-state"
        >
          <View className="h-14 w-14 items-center justify-center rounded-full bg-surface mb-3">
            <Icon name="Users" size={28} color="text-muted" />
          </View>
          <Typography
            variant="subhead-16"
            color="text"
            className="text-center font-medium"
          >
            {t("department.empty.title")}
          </Typography>
          <Typography
            variant="body-14"
            color="text-muted"
            className="mt-1 text-center"
          >
            {t("department.empty.description")}
          </Typography>
        </View>
      ) : (
        <FlatList
          data={departments}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 8,
            paddingBottom: insets.bottom + 96,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                void refetch()
              }}
            />
          }
          showsVerticalScrollIndicator={false}
          testID="departments-list"
        />
      )}

      {/* Floating Action Button (aligned with right 16) */}
      <HasPermission resource="departments" action="create" fallback={null}>
        <FloatingActionButton
          onPress={handleCreatePress}
          accessibilityLabel={t("department.create.title")}
          testID="departments-create-fab"
          style={{
            position: "absolute",
            right: 16,
            bottom: Math.max(insets.bottom, 16) + 16,
          }}
        />
      </HasPermission>

      {/* Create Department BottomSheet */}
      <CreateDepartmentSheet open={createOpen} onOpenChange={setCreateOpen} />

      {/* Edit Department BottomSheet */}
      <DepartmentFormSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        department={selectedDepartment}
      />

      {/* Department ActionSheet (Edit & Archive) */}
      <DepartmentActionSheet
        open={actionSheetOpen}
        onOpenChange={setActionSheetOpen}
        department={selectedDepartment}
        onEditPress={handleEditPress}
        onArchivePress={handleArchivePress}
      />

      {/* Archive Confirmation Sheet */}
      <ArchiveDepartmentSheet
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        department={selectedDepartment}
        onSuccess={() => void refetch()}
      />

      {/* Restore Department Confirmation Alert */}
      <RestoreDepartmentAlert
        open={restoreAlertOpen}
        onOpenChange={setRestoreAlertOpen}
        department={selectedDepartment}
        onSuccess={() => void refetch()}
      />
    </View>
  )
}

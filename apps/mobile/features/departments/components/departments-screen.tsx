import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { FlatList, RefreshControl, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { HasPermission, usePermissions } from "@/lib/access-control"

import { useDepartmentsScreen } from "../hooks/use-departments-screen"
import type {
  DepartmentSummaryResponse,
  DepartmentsScreenProps,
} from "../types"
import { AppliedFilterChips } from "./applied-filter-chips"
import { ArchiveDepartmentSheet } from "./archive-department-sheet"
import { CreateDepartmentSheet } from "./create-department-sheet"
import { DeleteDepartmentAlert } from "./delete-department-alert"
import { DepartmentCard } from "./department-card"
import { DepartmentFilterSheet } from "./department-filter-sheet"
import { DepartmentFormSheet } from "./department-form-sheet"
import { FloatingActionButton } from "./floating-action-button"
import { RestoreDepartmentAlert } from "./restore-department-alert"

export function DepartmentsScreen({
  onCreatePress,
  onDepartmentPress,
  onEditPress,
  onArchivePress,
  onDeletePress,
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
    archiveOpen,
    setArchiveOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    filterOpen,
    setFilterOpen,
    selectedDepartment,
    statusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    hasActiveFilters,
    appliedFilters,
    handleApplyFilters,
    handleClearFilters,
    handleCloseSearch,
    handleCreatePress,
    handleEditPress,
    handleArchivePress,
    handleDeletePress,
    handleRestorePress,
    departments,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useDepartmentsScreen({
    onCreatePress,
    onDepartmentPress,
    onEditPress,
    onArchivePress,
    onDeletePress,
    onRestorePress,
  })

  const handleCardPress = (department: DepartmentSummaryResponse) => {
    if (onDepartmentPress) {
      onDepartmentPress(department)
      return
    }
    if (canViewDesignations) {
      router.push(`/departments/${department.slug}`)
    }
  }

  const hasSearch = Boolean(search.trim())
  const hasFilters = hasActiveFilters || hasSearch
  const isZeroRecordsUnfiltered =
    !isLoading && !error && departments.length === 0 && !hasFilters
  const showHeaderActions = !searchOpen && !error && !isZeroRecordsUnfiltered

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
          {showHeaderActions ? (
            <>
              <Header.Action
                icon="Filter"
                badge={hasActiveFilters}
                accessibilityLabel={t("department.filters.title")}
                onPress={() => setFilterOpen(true)}
                testID="departments-filter-toggle"
              />
              <Header.Action
                icon="Search"
                accessibilityLabel={t("department.searchPlaceholder")}
                onPress={() => setSearchOpen(true)}
                testID="departments-search-toggle"
              />
            </>
          ) : null}
        </Header.Actions>
      </Header>

      {!error && (
        <AppliedFilterChips
          testID="applied-filter-chips"
          items={appliedFilters}
          onClearAll={handleClearFilters}
        />
      )}

      {isLoading ? (
        <View
          className="gap-3 px-4 py-3"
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
          <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-surface">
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
          renderItem={({ item }) => (
            <DepartmentCard
              department={item}
              onPress={handleCardPress}
              onEditPress={handleEditPress}
              onArchivePress={handleArchivePress}
              onDeletePress={handleDeletePress}
              onRestorePress={handleRestorePress}
            />
          )}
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

      <DepartmentFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        status={statusTab}
        onApply={handleApplyFilters}
      />

      <CreateDepartmentSheet open={createOpen} onOpenChange={setCreateOpen} />

      <DepartmentFormSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        department={selectedDepartment}
      />

      <ArchiveDepartmentSheet
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        department={selectedDepartment}
        onSuccess={() => void refetch()}
      />

      <DeleteDepartmentAlert
        open={deleteAlertOpen}
        onOpenChange={setDeleteAlertOpen}
        department={selectedDepartment}
        onSuccess={() => void refetch()}
      />

      <RestoreDepartmentAlert
        open={restoreAlertOpen}
        onOpenChange={setRestoreAlertOpen}
        department={selectedDepartment}
        onSuccess={() => void refetch()}
      />
    </View>
  )
}

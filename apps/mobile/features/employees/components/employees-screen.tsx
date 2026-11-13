import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Header } from "@krew/ui-native/components/header"
import { Icon } from "@krew/ui-native/components/icon"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { ActivityIndicator, FlatList, RefreshControl, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import { FloatingActionButton } from "@/features/departments/components/floating-action-button"
import { HasPermission } from "@/lib/access-control"

import { useEmployeesScreen } from "../hooks/use-employees-screen"
import type { EmployeeSummaryResponse, EmployeesScreenProps } from "../types"
import { AppliedFilterChips } from "./applied-filter-chips"
import { ArchiveEmployeeSheet } from "./archive-employee-sheet"
import { CreateEmployeeSheet } from "./create-employee-sheet"
import { DeleteEmployeeAlert } from "./delete-employee-alert"
import { EditEmployeeSheet } from "./edit-employee-sheet"
import { EmployeeCard } from "./employee-card"
import { EmployeeFilterSheet } from "./employee-filter-sheet"
import { RestoreEmployeeAlert } from "./restore-employee-alert"

export function EmployeesScreen({
  onCreatePress,
  onEmployeePress,
  onEditPress,
  onArchivePress,
  onDeletePress,
  onRestorePress,
}: EmployeesScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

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
    selectedEmployee,
    statusTab,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    departmentFilter,
    designationFilter,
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
    handleEndReached,
    employees,
    isLoading,
    isFetching,
    isFetchingNextPage,
    error,
    refetch,
  } = useEmployeesScreen({
    onCreatePress,
    onEmployeePress,
    onEditPress,
    onArchivePress,
    onDeletePress,
    onRestorePress,
  })

  const handleCardPress = (employee: EmployeeSummaryResponse) => {
    if (onEmployeePress) {
      onEmployeePress(employee)
    } else {
      router.push(`/employees/${employee.id}`)
    }
  }

  const hasSearch = Boolean(search.trim())
  const hasFilters = hasActiveFilters || hasSearch
  const isZeroRecordsUnfiltered =
    !isLoading && !error && employees.length === 0 && !hasFilters
  const showHeaderActions = !searchOpen && !error && !isZeroRecordsUnfiltered

  return (
    <View testID="employees-screen" className="flex-1 bg-bg">
      <Header topInset={insets.top} background="none">
        <Header.BackButton
          onPress={() => {
            if (searchOpen) {
              handleCloseSearch()
            } else {
              router.back()
            }
          }}
          testID="employees-back-button"
        />

        <Header.Content>
          {searchOpen ? (
            <Header.Search
              value={search}
              onChangeText={setSearch}
              placeholder={t("employee.searchPlaceholder")}
              onClose={handleCloseSearch}
              autoFocus
              testID="employees-search-input"
            />
          ) : (
            <Header.Title>{t("employee.title")}</Header.Title>
          )}
        </Header.Content>

        <Header.Actions>
          {showHeaderActions ? (
            <>
              <Header.Action
                icon="Filter"
                badge={hasActiveFilters}
                accessibilityLabel={t("employee.filters.title")}
                onPress={() => setFilterOpen(true)}
                testID="employees-filter-toggle"
              />
              <Header.Action
                icon="Search"
                accessibilityLabel={t("employee.searchPlaceholder")}
                onPress={() => setSearchOpen(true)}
                testID="employees-search-toggle"
              />
            </>
          ) : null}
        </Header.Actions>
      </Header>

      {!error && (
        <AppliedFilterChips
          items={appliedFilters}
          onClearAll={handleClearFilters}
        />
      )}

      {isLoading ? (
        <View className="gap-3 px-4 py-3" testID="employees-loading-skeletons">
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
          testID="employees-error-state"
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
              : t("employee.empty.description")}
          </Typography>
          <Button
            variant="primary"
            size="md"
            onPress={() => refetch()}
            className="mt-6"
            testID="employees-retry-button"
          >
            <Button.Label>{t("common.actions.retry")}</Button.Label>
          </Button>
        </View>
      ) : employees.length === 0 ? (
        <View
          className="flex-1 items-center justify-center px-4 py-6"
          testID="employees-empty-state"
        >
          <View className="mb-3 h-14 w-14 items-center justify-center rounded-full bg-surface">
            <Icon name="UsersThree" size={28} color="text-muted" />
          </View>
          <Typography
            variant="subhead-16"
            color="text"
            className="text-center font-medium"
          >
            {t("employee.empty.title")}
          </Typography>
          <Typography
            variant="body-14"
            color="text-muted"
            className="mt-1 text-center"
          >
            {t("employee.empty.description")}
          </Typography>
        </View>
      ) : (
        <FlatList
          data={employees}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <EmployeeCard
              employee={item}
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
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            isFetchingNextPage ? (
              <View className="items-center justify-center py-4">
                <ActivityIndicator size="small" />
              </View>
            ) : undefined
          }
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading && !isFetchingNextPage}
              onRefresh={() => {
                void refetch()
              }}
            />
          }
          showsVerticalScrollIndicator={false}
          testID="employees-list"
        />
      )}

      <HasPermission resource="employees" action="create" fallback={null}>
        <FloatingActionButton
          onPress={handleCreatePress}
          accessibilityLabel={t("employee.create.title")}
          testID="employees-create-fab"
          style={{
            position: "absolute",
            right: 16,
            bottom: Math.max(insets.bottom, 16) + 16,
          }}
        />
      </HasPermission>

      <CreateEmployeeSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSuccess={() => void refetch()}
      />

      <EmployeeFilterSheet
        open={filterOpen}
        onOpenChange={setFilterOpen}
        status={statusTab}
        departmentId={departmentFilter}
        designationId={designationFilter}
        onApply={handleApplyFilters}
      />

      <ArchiveEmployeeSheet
        open={archiveOpen}
        onOpenChange={setArchiveOpen}
        employee={selectedEmployee}
        onSuccess={() => void refetch()}
      />

      <DeleteEmployeeAlert
        open={deleteAlertOpen}
        onOpenChange={setDeleteAlertOpen}
        employee={selectedEmployee}
        onSuccess={() => void refetch()}
      />

      <EditEmployeeSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        employee={selectedEmployee}
        onSuccess={() => void refetch()}
      />

      <RestoreEmployeeAlert
        open={restoreAlertOpen}
        onOpenChange={setRestoreAlertOpen}
        employee={selectedEmployee}
        onSuccess={() => void refetch()}
      />
    </View>
  )
}

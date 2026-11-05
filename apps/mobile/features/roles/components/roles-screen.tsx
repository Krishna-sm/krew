import { FloatingActionButton } from "@/features/departments/components/floating-action-button"
import { HasPermission } from "@/lib/access-control"
import type { RoleSummaryResponse } from "@krew/contracts-access-control"
import { useT } from "@krew/locals/client"
import { EmptyState } from "@krew/ui-native/components/empty-state"
import { Header } from "@krew/ui-native/components/header"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { router } from "expo-router"
import { FlatList, RefreshControl, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useRolesScreen } from "../hooks/use-roles-screen"
import type { RolesScreenProps } from "../types"
import { CreateRoleSheet } from "./create-role-sheet"
import { DeleteRoleAlert } from "./delete-role-alert"
import { EditRoleSheet } from "./edit-role-sheet"
import { RoleActionSheet } from "./role-action-sheet"
import { RoleCard } from "./role-card"

export function RolesScreen({
  onCreatePress,
  onRolePress,
  onRoleActionsPress,
  onEditPress,
  onDeletePress,
}: RolesScreenProps = {}) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  const {
    roles,
    isLoading,
    isFetching,
    refetch,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    selectedRole,
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    actionSheetOpen,
    setActionSheetOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    canEditRoles,
    handleCreatePress,
    handleRolePress,
    handleRoleActionsPress,
    handleEditPress,
    handleDeletePress,
    handleCreateRole,
    handleEditRole,
    handleDeleteRole,
    isSubmitting,
  } = useRolesScreen({
    onCreatePress,
    onRolePress,
    onRoleActionsPress,
    onEditPress,
    onDeletePress,
  })

  const renderItem = ({ item }: { item: RoleSummaryResponse }) => (
    <RoleCard
      role={item}
      onPress={() => handleRolePress(item)}
      onActionPress={
        canEditRoles ? () => handleRoleActionsPress(item) : undefined
      }
    />
  )

  return (
    <View className="flex-1 bg-bg" testID="roles-screen">
      <Header topInset={insets.top} background="none">
        <Header.BackButton
          onPress={() => {
            if (searchOpen) {
              handleCloseSearch()
            } else if (router.canGoBack()) {
              router.back()
            } else {
              router.replace("/(main)/(tabs)/home")
            }
          }}
          testID="roles-back-button"
        />

        <Header.Content>
          {searchOpen ? (
            <Header.Search
              value={search}
              onChangeText={setSearch}
              placeholder={t("role.searchPlaceholder")}
              onClose={handleCloseSearch}
              autoFocus
              testID="roles-search-input"
            />
          ) : (
            <Header.Title>{t("role.title")}</Header.Title>
          )}
        </Header.Content>

        <Header.Actions>
          {!searchOpen ? (
            <Header.Action
              icon="Search"
              accessibilityLabel={t("role.searchPlaceholder")}
              onPress={() => setSearchOpen(true)}
              testID="roles-search-toggle-button"
            />
          ) : null}
        </Header.Actions>
      </Header>

      {isLoading && roles.length === 0 ? (
        <View className="p-4 gap-3">
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </View>
      ) : (
        <FlatList
          data={roles}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{
            padding: 16,
            gap: 12,
            paddingBottom: insets.bottom + 80,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isLoading}
              onRefresh={() => {
                void refetch()
              }}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title={t("role.title")}
              description={t("role.subtitle")}
            />
          }
          testID="roles-list"
        />
      )}

      <HasPermission resource="roles" action="edit" fallback={null}>
        <FloatingActionButton
          onPress={handleCreatePress}
          accessibilityLabel={t("role.createRole")}
          testID="roles-fab-create-role"
          style={{
            position: "absolute",
            right: 16,
            bottom: Math.max(insets.bottom, 16) + 16,
          }}
        />
      </HasPermission>

      <CreateRoleSheet
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreateRole}
        isSubmitting={isSubmitting}
      />

      <RoleActionSheet
        open={actionSheetOpen}
        onOpenChange={setActionSheetOpen}
        role={selectedRole}
        onEditPress={handleEditPress}
        onDeletePress={handleDeletePress}
      />

      <EditRoleSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        role={selectedRole}
        onSubmit={handleEditRole}
        isSubmitting={isSubmitting}
      />

      <DeleteRoleAlert
        open={deleteAlertOpen}
        onOpenChange={setDeleteAlertOpen}
        role={selectedRole}
        onConfirm={handleDeleteRole}
        isDeleting={isSubmitting}
      />
    </View>
  )
}

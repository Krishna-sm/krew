import { ACTIONS, RESOURCES, scopesOf } from "@krew/contracts-access-control"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Card } from "@krew/ui-native/components/card"
import { Header } from "@krew/ui-native/components/header"
import { Notice } from "@krew/ui-native/components/notice"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Switch } from "@krew/ui-native/components/switch"
import { Typography } from "@krew/ui-native/components/typography"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { useRoleDetail } from "../hooks/use-role-detail"
import type { RoleDetailScreenProps } from "../types"
import { DeleteRoleAlert } from "./delete-role-alert"
import { EditRoleSheet } from "./edit-role-sheet"
import { ReviewChangesSheet } from "./review-changes-sheet"
import { RoleActionSheet } from "./role-action-sheet"

export function RoleDetailScreen(props: RoleDetailScreenProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()

  const {
    role,
    isLoading,
    currentRules,
    changedCells,
    isDirty,
    canEditRoles,
    reviewOpen,
    setReviewOpen,
    editOpen,
    setEditOpen,
    actionSheetOpen,
    setActionSheetOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    toggleAction,
    discardChanges,
    applyChanges,
    handleEditRole,
    handleDeleteRole,
    handleBackPress,
    handleEditPress,
    handleDeletePress,
    isApplying,
    isSubmitting,
  } = useRoleDetail(props)

  const isLocked = Boolean(role?.locked)

  return (
    <View className="flex-1 bg-bg" testID="role-detail-screen">
      <Header topInset={insets.top} background="none">
        <Header.BackButton
          onPress={handleBackPress}
          testID="role-detail-back-button"
        />

        <Header.Content>
          <Header.Title>{role?.name ?? t("role.title")}</Header.Title>
        </Header.Content>

        <Header.Actions>
          {!isLocked && canEditRoles && role ? (
            <Header.Action
              icon="DotsThreeVertical"
              accessibilityLabel="Role actions"
              onPress={() => setActionSheetOpen(true)}
              testID="role-detail-actions-button"
            />
          ) : null}
        </Header.Actions>
      </Header>

      {isLoading && !role ? (
        <View className="p-4 gap-4">
          <Skeleton className="h-16 w-full rounded-card" />
          <Skeleton className="h-48 w-full rounded-card" />
          <Skeleton className="h-48 w-full rounded-card" />
        </View>
      ) : (
        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            padding: 16,
            gap: 16,
            paddingBottom: insets.bottom + (isDirty ? 100 : 32),
          }}
          showsVerticalScrollIndicator={false}
          testID="role-detail-content"
        >
          {isLocked ? (
            <Notice
              variant="info"
              title={t("role.locked")}
              description={t("role.lockedNotice")}
              testID="role-locked-notice"
            />
          ) : (
            <Notice
              variant="info"
              title={t("role.table.permission")}
              description={t("role.unlockedNotice")}
              testID="role-unlocked-notice"
            />
          )}

          {RESOURCES.map((resource) => {
            const actions = ACTIONS[resource]
            const resourceLabel = t(`role.resources.${resource}`)

            return (
              <Card
                key={resource}
                padding="md"
                className="border border-border bg-surface"
                testID={`resource-card-${resource}`}
              >
                <View className="mb-3 border-b border-border pb-2.5">
                  <Typography variant="body-14-medium" color="text">
                    {resourceLabel}
                  </Typography>
                </View>

                <View className="gap-3.5">
                  {actions.map((action) => {
                    const scopes = scopesOf(
                      currentRules,
                      resource,
                      action as never
                    )
                    const isGranted = scopes.includes("all")
                    const actionLabel = t(`role.table.actions.${action}`)

                    return (
                      <View
                        key={`${resource}-${action}`}
                        className="flex-row items-center justify-between"
                        testID={`permission-row-${resource}-${action}`}
                      >
                        <Typography variant="body-14" color="text">
                          {actionLabel}
                        </Typography>

                        <Switch
                          checked={isGranted}
                          onCheckedChange={(checked) =>
                            toggleAction(resource, action as never, checked)
                          }
                          disabled={isLocked || !canEditRoles || isApplying}
                          accessibilityLabel={`${resourceLabel} ${actionLabel}`}
                          testID={`switch-${resource}-${action}`}
                        />
                      </View>
                    )
                  })}
                </View>
              </Card>
            )
          })}
        </ScrollView>
      )}

      {isDirty && canEditRoles && (
        <View
          className="absolute inset-x-0 bottom-0 z-20 flex-row items-center justify-between border-t border-border bg-surface px-4 py-3 shadow-lg"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          testID="role-detail-sticky-footer"
        >
          <Button
            variant="ghost"
            size="sm"
            onPress={discardChanges}
            disabled={isApplying}
            testID="role-detail-discard-btn"
          >
            {t("role.discard")}
          </Button>

          <Button
            variant="primary"
            size="sm"
            onPress={() => setReviewOpen(true)}
            disabled={isApplying}
            className="flex-row items-center gap-2"
            testID="role-detail-review-btn"
          >
            <Typography variant="body-14-medium" color="surface">
              {t("role.reviewChanges")}
            </Typography>
            <Badge variant="warning">{changedCells.length}</Badge>
          </Button>
        </View>
      )}

      <ReviewChangesSheet
        open={reviewOpen}
        onOpenChange={setReviewOpen}
        changedCells={changedCells}
        onConfirmApply={applyChanges}
        isApplying={isApplying}
      />

      <RoleActionSheet
        open={actionSheetOpen}
        onOpenChange={setActionSheetOpen}
        role={role ?? null}
        onEditPress={handleEditPress}
        onDeletePress={handleDeletePress}
      />

      <EditRoleSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        role={role ?? null}
        onSubmit={handleEditRole}
        isSubmitting={isSubmitting}
      />

      <DeleteRoleAlert
        open={deleteAlertOpen}
        onOpenChange={setDeleteAlertOpen}
        role={role ?? null}
        onConfirm={handleDeleteRole}
        isDeleting={isSubmitting}
      />
    </View>
  )
}

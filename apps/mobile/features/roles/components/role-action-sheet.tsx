import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"
import type { RoleActionSheetProps } from "../types"

export function RoleActionSheet({
  open,
  onOpenChange,
  role,
  onEditPress,
  onDeletePress,
}: RoleActionSheetProps) {
  const { t } = useT()

  if (!role) return null

  const memberCount = role.memberCount ?? 0
  const memberCountText =
    memberCount === 1
      ? t("role.members", { count: memberCount })
      : t("role.membersPlural", { count: memberCount })

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["35%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{role.name}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {memberCountText}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-2 py-2">
          <HasPermission resource="roles" action="edit" fallback={null}>
            <Button
              variant="ghost"
              size="md"
              testID="role-actions-edit-button"
              className="w-full flex-row items-center justify-start gap-3 px-3 py-3 rounded-button"
              onPress={() => {
                onOpenChange(false)
                onEditPress?.(role)
              }}
            >
              <Icon name="PencilSimple" size={18} color="text" />
              <Button.Label className="text-text font-medium">
                {t("common.actions.edit")}
              </Button.Label>
            </Button>

            <Button
              variant="ghost"
              size="md"
              testID="role-actions-delete-button"
              className="w-full flex-row items-center justify-start gap-3 px-3 py-3 rounded-button"
              onPress={() => {
                onOpenChange(false)
                onDeletePress?.(role)
              }}
            >
              <Icon name="WarningCircle" size={18} color="status-rejected" />
              <Button.Label className="text-status-rejected font-medium">
                {t("common.actions.delete")}
              </Button.Label>
            </Button>
          </HasPermission>
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}

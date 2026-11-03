import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"
import type { DepartmentSummaryResponse } from "../types"

export interface DepartmentActionSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  department: DepartmentSummaryResponse | null
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
}

export function DepartmentActionSheet({
  open,
  onOpenChange,
  department,
  onEditPress,
  onArchivePress,
}: DepartmentActionSheetProps) {
  const { t } = useT()

  if (!department) return null

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["35%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{department.name}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {department.code}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-2 py-2">
          <HasPermission resource="departments" action="edit" fallback={null}>
            <Button
              variant="ghost"
              size="md"
              className="w-full flex-row items-center justify-start gap-3 px-3 py-3 rounded-button"
              onPress={() => {
                onOpenChange(false)
                onEditPress?.(department)
              }}
              testID="department-action-edit"
            >
              <Icon name="PencilSimple" size={20} color="text" />
              <Button.Label className="text-text font-medium">
                {t("department.actions.edit")}
              </Button.Label>
            </Button>
          </HasPermission>

          <HasPermission
            resource="departments"
            action="archive"
            fallback={null}
          >
            <Button
              variant="ghost"
              size="md"
              className="w-full flex-row items-center justify-start gap-3 px-3 py-3 rounded-button"
              onPress={() => {
                onOpenChange(false)
                onArchivePress?.(department)
              }}
              testID="department-action-archive"
            >
              <Icon name="WarningCircle" size={20} color="status-rejected" />
              <Button.Label className="text-status-rejected font-medium">
                {t("department.actions.archive")}
              </Button.Label>
            </Button>
          </HasPermission>
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}

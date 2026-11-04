import { HasPermission } from "@/lib/access-control"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { useT } from "@krew/locals/client"
import { BottomSheet } from "@krew/ui-native/components/bottom-sheet"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

export interface DesignationActionSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  designation: DesignationSummaryResponse | null
  onEditPress?: (designation: DesignationSummaryResponse) => void
  onArchivePress?: (designation: DesignationSummaryResponse) => void
}

export function DesignationActionSheet({
  open,
  onOpenChange,
  designation,
  onEditPress,
  onArchivePress,
}: DesignationActionSheetProps) {
  const { t } = useT()

  if (!designation) return null

  const memberCount = designation.headcount ?? 0
  const countText = `${memberCount} ${memberCount === 1 ? t("designation.table.employee") : t("designation.table.employeesPlural")}`

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} snapPoints={["35%"]}>
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />

      <BottomSheet.Header>
        <View className="flex-1 pr-2">
          <BottomSheet.Title>{designation.name}</BottomSheet.Title>
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5"
          >
            {countText}
          </Typography>
        </View>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>

      <BottomSheet.Body>
        <View className="gap-2 py-2">
          <HasPermission resource="designations" action="edit" fallback={null}>
            <Button
              variant="ghost"
              size="md"
              className="w-full flex-row items-center justify-start gap-3 px-3 py-3 rounded-button"
              onPress={() => {
                onOpenChange(false)
                onEditPress?.(designation)
              }}
              testID="designation-action-edit"
            >
              <Icon name="PencilSimple" size={20} color="text" />
              <Button.Label className="text-text font-medium">
                {t("designation.actions.edit")}
              </Button.Label>
            </Button>
          </HasPermission>

          <HasPermission
            resource="designations"
            action="archive"
            fallback={null}
          >
            <Button
              variant="ghost"
              size="md"
              className="w-full flex-row items-center justify-start gap-3 px-3 py-3 rounded-button"
              onPress={() => {
                onOpenChange(false)
                onArchivePress?.(designation)
              }}
              testID="designation-action-archive"
            >
              <Icon name="WarningCircle" size={20} color="status-rejected" />
              <Button.Label className="text-status-rejected font-medium">
                {t("designation.actions.archive")}
              </Button.Label>
            </Button>
          </HasPermission>
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}

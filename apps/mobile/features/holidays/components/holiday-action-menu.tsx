import type { HolidayResponse } from "@krew/contracts-holiday"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Menu } from "@krew/ui-native/components/menu"

import { HasPermission, usePermissions } from "@/lib/access-control"

export interface HolidayActionMenuProps {
  holiday: HolidayResponse
  onEditPress: (holiday: HolidayResponse) => void
  onDeletePress: (holiday: HolidayResponse) => void
  testID?: string
}

export function HolidayActionMenu({
  holiday,
  onEditPress,
  onDeletePress,
  testID = `holiday-actions-${holiday.id}`,
}: HolidayActionMenuProps) {
  const { t } = useT()
  const { hasPermission } = usePermissions()

  const canEdit = hasPermission("holidays", "edit")
  const canDelete = hasPermission("holidays", "delete")

  if (!canEdit && !canDelete) {
    return null
  }

  return (
    <Menu>
      <Menu.Trigger asChild testID={testID}>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 min-h-0 w-8 items-center justify-center rounded-chip p-0"
          accessibilityLabel={t("holiday.table.actions")}
          testID={testID}
        >
          <Icon name="DotsThreeVertical" size={20} color="text-muted" />
        </Button>
      </Menu.Trigger>

      <Menu.Content>
        <HasPermission resource="holidays" action="edit" fallback={null}>
          <Menu.Item
            icon="PencilSimple"
            onPress={() => onEditPress(holiday)}
            testID={`holiday-action-edit-${holiday.id}`}
          >
            <Menu.ItemLabel>{t("common.actions.edit")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        <HasPermission resource="holidays" action="delete" fallback={null}>
          <Menu.Item
            icon="Trash"
            variant="destructive"
            onPress={() => onDeletePress(holiday)}
            testID={`holiday-action-delete-${holiday.id}`}
          >
            <Menu.ItemLabel>{t("common.actions.delete")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>
      </Menu.Content>
    </Menu>
  )
}

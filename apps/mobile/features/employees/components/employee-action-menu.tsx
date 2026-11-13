import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Menu } from "@krew/ui-native/components/menu"

import { HasPermission } from "@/lib/access-control"

import type { EmployeeActionMenuProps } from "../types"

export function EmployeeActionMenu({
  employee,
  onEditPress,
  onArchivePress,
  onDeletePress,
  trigger,
  testID = employee ? `employee-actions-${employee.id}` : "employee-actions",
}: EmployeeActionMenuProps) {
  const { t } = useT()

  if (!employee) return null

  return (
    <Menu>
      <Menu.Trigger asChild testID={testID}>
        {trigger ?? (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 min-h-0 w-8 items-center justify-center rounded-chip p-0"
            accessibilityLabel={t("employee.table.actions")}
            testID={testID}
            onPress={(e) => {
              e?.stopPropagation?.()
            }}
          >
            <Icon name="DotsThreeVertical" size={20} color="text-muted" />
          </Button>
        )}
      </Menu.Trigger>

      <Menu.Content>
        <HasPermission resource="employees" action="edit" fallback={null}>
          <Menu.Item
            icon="PencilSimple"
            onPress={() => onEditPress?.()}
            testID="employee-action-edit"
          >
            <Menu.ItemLabel>{t("common.actions.edit")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        {onArchivePress && (
          <HasPermission resource="employees" action="archive" fallback={null}>
            <Menu.Item
              icon="WarningCircle"
              variant="destructive"
              onPress={() => onArchivePress()}
              testID="employee-action-archive"
            >
              <Menu.ItemLabel>{t("common.actions.archive")}</Menu.ItemLabel>
            </Menu.Item>
          </HasPermission>
        )}

        {onDeletePress && (
          <HasPermission resource="employees" action="delete" fallback={null}>
            <Menu.Item
              icon="Trash"
              variant="destructive"
              onPress={() => onDeletePress()}
              testID="employee-action-delete"
            >
              <Menu.ItemLabel>{t("common.actions.delete")}</Menu.ItemLabel>
            </Menu.Item>
          </HasPermission>
        )}
      </Menu.Content>
    </Menu>
  )
}

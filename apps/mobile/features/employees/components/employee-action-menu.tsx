import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Menu } from "@krew/ui-native/components/menu"
import type { EmployeeActionMenuProps } from "../types"

export function EmployeeActionMenu({
  employee,
  onOpenPress,
  onEditPress,
  onArchivePress,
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
            className="h-8 w-8 min-h-0 p-0 -mr-2 -my-1 rounded-chip items-center justify-center"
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
        {onOpenPress && (
          <HasPermission resource="employees" action="view" fallback={null}>
            <Menu.Item
              icon="Eye"
              onPress={() => onOpenPress()}
              testID="employee-action-view"
            >
              <Menu.ItemLabel>{t("common.actions.open")}</Menu.ItemLabel>
            </Menu.Item>
          </HasPermission>
        )}

        {onEditPress && (
          <HasPermission resource="employees" action="edit" fallback={null}>
            <Menu.Item
              icon="PencilSimple"
              onPress={() => onEditPress()}
              testID="employee-action-edit"
            >
              <Menu.ItemLabel>{t("common.actions.edit")}</Menu.ItemLabel>
            </Menu.Item>
          </HasPermission>
        )}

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
      </Menu.Content>
    </Menu>
  )
}

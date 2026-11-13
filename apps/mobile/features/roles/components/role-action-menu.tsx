import type { RoleSummaryResponse } from "@krew/contracts-access-control"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Menu } from "@krew/ui-native/components/menu"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

export interface RoleActionMenuProps {
  role: RoleSummaryResponse | null
  onEditPress?: (role: RoleSummaryResponse) => void
  onDeletePress?: (role: RoleSummaryResponse) => void
  trigger?: React.ReactNode
  testID?: string
}

export function RoleActionMenu({
  role,
  onEditPress,
  onDeletePress,
  trigger,
  testID = role ? `role-actions-button-${role.id}` : "role-actions-button",
}: RoleActionMenuProps) {
  const { t } = useT()

  if (!role) return null

  return (
    <Menu>
      <Menu.Trigger asChild testID={testID}>
        {trigger ?? (
          <Button
            variant="ghost"
            size="sm"
            testID={testID}
            accessibilityLabel={`${role.name} actions`}
            className="h-8 w-8 items-center justify-center p-0"
            onPress={(e) => {
              e?.stopPropagation?.()
            }}
          >
            <Icon name="DotsThreeVertical" size={18} color="text-muted" />
          </Button>
        )}
      </Menu.Trigger>

      <Menu.Content>
        <HasPermission resource="roles" action="edit" fallback={null}>
          <Menu.Item
            icon="PencilSimple"
            onPress={() => onEditPress?.(role)}
            testID="role-actions-edit-button"
          >
            <Menu.ItemLabel>{t("common.actions.edit")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        <HasPermission resource="roles" action="delete" fallback={null}>
          <Menu.Item
            icon="Trash"
            variant="destructive"
            onPress={() => onDeletePress?.(role)}
            testID="role-actions-delete-button"
          >
            <Menu.ItemLabel>{t("common.actions.delete")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>
      </Menu.Content>
    </Menu>
  )
}

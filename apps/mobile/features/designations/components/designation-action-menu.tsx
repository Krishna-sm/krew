import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Menu } from "@krew/ui-native/components/menu"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

export interface DesignationActionMenuProps {
  designation: DesignationSummaryResponse | null
  onEditPress?: (designation: DesignationSummaryResponse) => void
  onArchivePress?: (designation: DesignationSummaryResponse) => void
  onDeletePress?: (designation: DesignationSummaryResponse) => void
  trigger?: React.ReactNode
  testID?: string
}

export function DesignationActionMenu({
  designation,
  onEditPress,
  onArchivePress,
  onDeletePress,
  trigger,
  testID = designation
    ? `designation-actions-${designation.id}`
    : "designation-actions",
}: DesignationActionMenuProps) {
  const { t } = useT()

  if (!designation) return null

  return (
    <Menu>
      <Menu.Trigger asChild testID={testID}>
        {trigger ?? (
          <Button
            variant="ghost"
            size="sm"
            className="-my-1 -mr-2 h-8 min-h-0 w-8 items-center justify-center rounded-chip p-0"
            accessibilityLabel={t("designation.table.actions")}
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
        <HasPermission resource="designations" action="edit" fallback={null}>
          <Menu.Item
            icon="PencilSimple"
            onPress={() => onEditPress?.(designation)}
            testID="designation-action-edit"
          >
            <Menu.ItemLabel>{t("common.actions.edit")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        <HasPermission resource="designations" action="archive" fallback={null}>
          <Menu.Item
            icon="WarningCircle"
            variant="destructive"
            onPress={() => onArchivePress?.(designation)}
            testID="designation-action-archive"
          >
            <Menu.ItemLabel>{t("common.actions.archive")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        <HasPermission resource="designations" action="delete" fallback={null}>
          <Menu.Item
            icon="Trash"
            variant="destructive"
            onPress={() => onDeletePress?.(designation)}
            testID="designation-action-delete"
          >
            <Menu.ItemLabel>{t("common.actions.delete")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>
      </Menu.Content>
    </Menu>
  )
}

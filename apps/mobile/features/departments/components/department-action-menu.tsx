import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Menu } from "@krew/ui-native/components/menu"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import type { DepartmentSummaryResponse } from "../types"

export interface DepartmentActionMenuProps {
  department: DepartmentSummaryResponse | null
  onEditPress?: (department: DepartmentSummaryResponse) => void
  onArchivePress?: (department: DepartmentSummaryResponse) => void
  onDeletePress?: (department: DepartmentSummaryResponse) => void
  trigger?: React.ReactNode
  testID?: string
}

export function DepartmentActionMenu({
  department,
  onEditPress,
  onArchivePress,
  onDeletePress,
  trigger,
  testID = department
    ? `department-actions-${department.id}`
    : "department-actions",
}: DepartmentActionMenuProps) {
  const { t } = useT()

  if (!department) return null

  return (
    <Menu>
      <Menu.Trigger asChild testID={testID}>
        {trigger ?? (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 min-h-0 w-8 items-center justify-center rounded-chip p-0"
            accessibilityLabel={t("department.table.actions")}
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
        <HasPermission resource="departments" action="edit" fallback={null}>
          <Menu.Item
            icon="PencilSimple"
            onPress={() => onEditPress?.(department)}
            testID="department-action-edit"
          >
            <Menu.ItemLabel>{t("common.actions.edit")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        <HasPermission resource="departments" action="archive" fallback={null}>
          <Menu.Item
            icon="WarningCircle"
            variant="destructive"
            onPress={() => onArchivePress?.(department)}
            testID="department-action-archive"
          >
            <Menu.ItemLabel>{t("common.actions.archive")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>

        <HasPermission resource="departments" action="delete" fallback={null}>
          <Menu.Item
            icon="Trash"
            variant="destructive"
            onPress={() => onDeletePress?.(department)}
            testID="department-action-delete"
          >
            <Menu.ItemLabel>{t("common.actions.delete")}</Menu.ItemLabel>
          </Menu.Item>
        </HasPermission>
      </Menu.Content>
    </Menu>
  )
}

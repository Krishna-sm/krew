import { HasPermission } from "@/lib/access-control"
import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"
import type { EmployeeCardProps } from "../types"
import { EmployeeActionMenu } from "./employee-action-menu"

export function EmployeeCard({
  employee,
  onPress,
  onEditPress,
  onArchivePress,
  onRestorePress,
}: EmployeeCardProps) {
  const { t } = useT()
  const isArchived =
    employee.status === "archived" || Boolean(employee.archivedAt)

  return (
    <View
      testID={`employee-item-${employee.id}`}
      accessibilityLabel={employee.name}
      className="w-full flex-col items-stretch justify-start rounded-card bg-surface border border-border p-4 mb-3"
    >
      <View className="w-full flex-row items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="flex-1 flex-row items-center justify-start p-0 min-h-0 bg-transparent rounded-none"
          onPress={() => onPress?.(employee)}
          accessibilityRole="button"
          accessibilityLabel={employee.name}
        >
          <Avatar size="md" src={employee.image} name={employee.name} />
          <View className="flex-1 ml-3 items-start">
            <Typography variant="subhead-16" color="text" numberOfLines={1}>
              {employee.name}
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              numberOfLines={1}
              className="mt-0.5"
            >
              {employee.designation ?? t("employee.table.noDesignation")}
            </Typography>
          </View>
        </Button>

        {isArchived ? (
          <HasPermission resource="employees" action="archive" fallback={null}>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 min-h-0 p-0 -mr-2 -my-1 rounded-chip items-center justify-center"
              accessibilityLabel={t("common.actions.restore")}
              testID={`employee-restore-${employee.id}`}
              onPress={() => onRestorePress?.(employee)}
            >
              <Icon name="ArrowsClockwise" size={20} color="text-muted" />
            </Button>
          </HasPermission>
        ) : (
          <EmployeeActionMenu
            employee={employee}
            testID={`employee-actions-${employee.id}`}
            onOpenPress={onPress ? () => onPress(employee) : undefined}
            onEditPress={onEditPress ? () => onEditPress(employee) : undefined}
            onArchivePress={
              onArchivePress ? () => onArchivePress(employee) : undefined
            }
          />
        )}
      </View>

      <Button
        variant="ghost"
        size="sm"
        className="w-full mt-3 flex-row items-center justify-between pt-2 border-t border-border p-0 min-h-0 bg-transparent rounded-none"
        onPress={() => onPress?.(employee)}
        accessibilityRole="button"
      >
        <View className="flex-row items-center gap-2">
          {employee.department && (
            <Badge variant="neutral">
              <Badge.Label>{employee.department}</Badge.Label>
            </Badge>
          )}
          <Typography variant="caption-12" color="text-muted">
            {employee.role}
          </Typography>
        </View>

        {isArchived ? (
          <Badge variant="danger">
            <Badge.Label>{t("employee.status.archived")}</Badge.Label>
          </Badge>
        ) : (
          <Typography variant="caption-12" color="text-muted">
            {employee.phoneNumber}
          </Typography>
        )}
      </Button>
    </View>
  )
}

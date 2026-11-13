import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import { HasPermission } from "@/lib/access-control"

import type { DepartmentCardProps } from "../types"
import { DepartmentActionMenu } from "./department-action-menu"

export function DepartmentCard({
  department,
  onPress,
  onEditPress,
  onArchivePress,
  onDeletePress,
  onRestorePress,
}: DepartmentCardProps) {
  const { t } = useT()
  const isArchived = Boolean(department.archivedAt)
  const memberCount = department.memberCount ?? 0
  const countText = `${memberCount} ${memberCount === 1 ? t("department.table.member") : t("department.table.membersPlural")}`

  return (
    <View
      testID={`department-item-${department.id}`}
      accessibilityLabel={department.name}
      className="relative mb-3 w-full"
    >
      <Button
        variant="secondary"
        onPress={() => onPress?.(department)}
        accessibilityRole="button"
        accessibilityLabel={department.name}
        testID={`department-card-button-${department.id}`}
        className="w-full flex-col items-stretch justify-start rounded-card p-4 shadow-none"
      >
        <View className="w-full flex-row items-center justify-between pr-8">
          <Typography
            variant="subhead-16"
            color="text"
            numberOfLines={1}
            className="flex-1"
          >
            {department.name}
          </Typography>
        </View>

        <View className="mt-2 w-full flex-row items-center justify-between">
          <View className="flex-1 flex-row items-center gap-2 pr-2">
            <Typography variant="caption-12-medium" color="text-muted">
              {department.code}
            </Typography>
            {department.lead?.name ? (
              <>
                <View className="h-1 w-1 rounded-full bg-border" />
                <Typography
                  variant="caption-12"
                  color="text-muted"
                  numberOfLines={1}
                >
                  {department.lead.name}
                </Typography>
              </>
            ) : null}
          </View>

          <Badge variant="neutral">
            <Badge.Label>{countText}</Badge.Label>
          </Badge>
        </View>
      </Button>

      <View className="absolute top-3.5 right-3.5 z-10">
        {isArchived ? (
          <HasPermission
            resource="departments"
            action="archive"
            fallback={null}
          >
            <Button
              variant="ghost"
              size="sm"
              className="h-8 min-h-0 w-8 items-center justify-center rounded-chip p-0"
              accessibilityLabel={t("department.actions.unarchive")}
              testID={`department-restore-${department.id}`}
              onPress={() => onRestorePress?.(department)}
            >
              <Icon name="ArrowsClockwise" size={20} color="text-muted" />
            </Button>
          </HasPermission>
        ) : (
          <DepartmentActionMenu
            department={department}
            testID={`department-actions-${department.id}`}
            onEditPress={
              onEditPress ? () => onEditPress(department) : undefined
            }
            onArchivePress={
              onArchivePress ? () => onArchivePress(department) : undefined
            }
            onDeletePress={
              onDeletePress ? () => onDeletePress(department) : undefined
            }
          />
        )}
      </View>
    </View>
  )
}

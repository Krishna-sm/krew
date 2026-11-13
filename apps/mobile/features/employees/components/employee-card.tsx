import { getCountryByPhone } from "@krew/infra/phoneNumber"
import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import { HasPermission } from "@/lib/access-control"

import type { EmployeeCardProps } from "../types"
import { EmployeeActionMenu } from "./employee-action-menu"

export function EmployeeCard({
  employee,
  onPress,
  onEditPress,
  onArchivePress,
  onDeletePress,
  onRestorePress,
}: EmployeeCardProps) {
  const { t } = useT()
  const isArchived =
    employee.status === "archived" || Boolean(employee.archivedAt)
  const phoneCountry = getCountryByPhone(employee.phoneNumber)

  return (
    <View
      testID={`employee-item-${employee.id}`}
      accessibilityLabel={employee.name}
      className="relative mb-3 w-full"
    >
      <Button
        variant="secondary"
        size="sm"
        onPress={() => onPress?.(employee)}
        accessibilityRole="button"
        accessibilityLabel={employee.name}
        className="w-full flex-col items-stretch justify-start rounded-card p-4 shadow-none"
      >
        <View className="w-full flex-row items-center justify-between pr-8">
          <View className="flex-1 flex-row items-center justify-start">
            <Avatar size="md" src={employee.image} name={employee.name} />
            <View className="ml-3 flex-1 items-start">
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
          </View>
        </View>

        <View className="mt-3 w-full flex-row items-center justify-between border-t border-border pt-2">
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
            <View className="flex-row items-center gap-1.5">
              {phoneCountry?.flag ? (
                <Typography variant="caption-12">
                  {phoneCountry.flag}
                </Typography>
              ) : null}
              <Typography variant="caption-12" color="text-muted">
                {employee.phoneNumber}
              </Typography>
            </View>
          )}
        </View>
      </Button>

      <View className="absolute top-3.5 right-3.5 z-10">
        {isArchived ? (
          <HasPermission resource="employees" action="archive" fallback={null}>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 min-h-0 w-8 items-center justify-center rounded-chip p-0"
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
            onEditPress={onEditPress ? () => onEditPress(employee) : undefined}
            onArchivePress={
              onArchivePress ? () => onArchivePress(employee) : undefined
            }
            onDeletePress={
              onDeletePress ? () => onDeletePress(employee) : undefined
            }
          />
        )}
      </View>
    </View>
  )
}

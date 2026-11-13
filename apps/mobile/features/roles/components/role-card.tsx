import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui-native/components/badge"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import type { RoleCardProps } from "../types"
import { RoleActionMenu } from "./role-action-menu"

export function RoleCard({
  role,
  onPress,
  onActionPress,
  onEditPress,
  onDeletePress,
  isDraft = false,
}: RoleCardProps) {
  const { t } = useT()

  const memberCount = role.memberCount ?? 0
  const memberCountText =
    memberCount === 1
      ? t("role.members", { count: memberCount })
      : t("role.membersPlural", { count: memberCount })

  return (
    <Button
      variant="secondary"
      testID={`role-card-${role.id}`}
      onPress={onPress}
      accessibilityLabel={role.name}
      className="w-full flex-col items-stretch justify-start rounded-card p-4 shadow-none"
    >
      <View className="w-full flex-row items-center justify-between">
        <View className="flex-1 flex-row items-center gap-2 pr-2">
          <Typography variant="body-14-medium" color="text" numberOfLines={1}>
            {role.name}
          </Typography>
          {role.locked && (
            <Icon
              name="Lock"
              size={14}
              color="text-muted"
              testID={`role-lock-icon-${role.id}`}
            />
          )}
        </View>

        <View className="flex-row items-center gap-1.5">
          {isDraft && (
            <Badge variant="warning" testID={`role-draft-badge-${role.id}`}>
              {t("role.draftBadge")}
            </Badge>
          )}

          {!role.locked && (onEditPress || onDeletePress || onActionPress) && (
            <RoleActionMenu
              role={role}
              onEditPress={onEditPress}
              onDeletePress={onDeletePress}
              testID={`role-actions-button-${role.id}`}
              trigger={
                onActionPress && !onEditPress && !onDeletePress ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    testID={`role-actions-button-${role.id}`}
                    accessibilityLabel={`${role.name} actions`}
                    onPress={(e) => {
                      e?.stopPropagation?.()
                      onActionPress(role)
                    }}
                    className="h-8 w-8 items-center justify-center p-0"
                  >
                    <Icon
                      name="DotsThreeVertical"
                      size={18}
                      color="text-muted"
                    />
                  </Button>
                ) : undefined
              }
            />
          )}
        </View>
      </View>

      <View className="mt-2.5 flex-row items-center gap-2">
        <Badge variant="neutral">{memberCountText}</Badge>
        {role.locked && (
          <Badge variant="neutral" className="gap-1">
            <Icon name="Lock" size={12} color="text-muted" />
            {t("role.locked")}
          </Badge>
        )}
      </View>
    </Button>
  )
}

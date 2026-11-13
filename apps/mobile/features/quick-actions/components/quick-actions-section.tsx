import { useT } from "@krew/locals/client"
import { Skeleton } from "@krew/ui-native/components/skeleton"
import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import { HasPermission, usePermissions } from "@/lib/access-control"

import { QUICK_ACTIONS } from "../quick-actions-registry"
import type { QuickActionConfig } from "../types"
import { QuickActionTile } from "./quick-action-tile"

export interface QuickActionsSectionProps {
  actions?: readonly QuickActionConfig[]
  onActionPress?: (action: QuickActionConfig) => void
  loading?: boolean
}

export function QuickActionsSection({
  actions = QUICK_ACTIONS,
  onActionPress,
  loading: externalLoading,
}: QuickActionsSectionProps) {
  const { t } = useT()
  const { hasPermission, isLoading: permissionsLoading } = usePermissions()
  const isLoading = externalLoading ?? permissionsLoading

  if (isLoading) {
    const skeletonCount = actions.length || 3
    return (
      <View testID="quick-actions-skeleton" className="mt-8 gap-3">
        <Skeleton variant="text" width={140} height={24} className="rounded" />
        <View className="flex-row flex-wrap gap-3">
          {Array.from({ length: skeletonCount }).map((_, i) => (
            <Skeleton
              key={i}
              variant="rectangular"
              height={112}
              className="w-[48%] rounded-card"
              testID={`quick-action-skeleton-${i}`}
            />
          ))}
        </View>
      </View>
    )
  }

  const allowedActions = actions.filter((action) =>
    hasPermission(action.permission.resource, action.permission.action)
  )

  if (allowedActions.length === 0) {
    return null
  }

  return (
    <View testID="quick-actions-section" className="mt-8 gap-3">
      <Typography variant="heading-20" color="text">
        {t("common.quickActions.title")}
      </Typography>
      <View className="flex-row flex-wrap gap-3">
        {allowedActions.map((action) => (
          <HasPermission
            key={action.id}
            resource={action.permission.resource}
            action={action.permission.action}
            fallback={null}
          >
            <QuickActionTile
              action={action}
              onPress={onActionPress ? () => onActionPress(action) : undefined}
            />
          </HasPermission>
        ))}
      </View>
    </View>
  )
}

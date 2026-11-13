import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import { View } from "react-native"

import type { QuickActionConfig } from "../types"

export interface QuickActionTileProps {
  action: QuickActionConfig
  onPress?: () => void
}

export function QuickActionTile({ action, onPress }: QuickActionTileProps) {
  const { t } = useT()

  const handlePress = () => {
    if (onPress) {
      onPress()
      return
    }
    router.push(action.href as never)
  }

  return (
    <Button
      variant="secondary"
      onPress={handlePress}
      accessibilityRole="link"
      testID={`quick-action-${action.id}`}
      className="h-28 w-[48%] flex-col items-center justify-center gap-2 rounded-card p-3 shadow-none"
    >
      <View className="h-10 w-10 items-center justify-center rounded-chip bg-brand-soft">
        <Icon name={action.icon} size={20} color="brand-text" />
      </View>
      <Typography variant="body-14-medium" color="text" className="text-center">
        {t(action.label)}
      </Typography>
    </Button>
  )
}

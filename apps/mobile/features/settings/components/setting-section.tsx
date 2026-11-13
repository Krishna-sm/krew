import { Typography } from "@krew/ui-native/components/typography"
import { View } from "react-native"

import type { SettingSectionProps } from "../types"

export function SettingSection({
  title,
  children,
  testID = `setting-section-${title.toLowerCase().replace(/\s+/g, "-")}`,
}: SettingSectionProps) {
  return (
    <View testID={testID} className="w-full flex-col">
      <Typography
        variant="caption-12-medium"
        color="text-muted"
        className="mb-1"
      >
        {title}
      </Typography>
      <View className="w-full flex-col">{children}</View>
    </View>
  )
}

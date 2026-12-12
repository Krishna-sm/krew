import { useT } from "@krew/locals/client"
import { Avatar } from "@krew/ui-native/components/avatar"
import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Typography } from "@krew/ui-native/components/typography"
import { useTheme } from "@krew/ui-native/theme"
import { View } from "react-native"

import type { ProfileHeroProps } from "../types"

export function ProfileHero({
  name,
  subtitle,
  image,
  onPress,
  testID = "profile-hero",
}: ProfileHeroProps) {
  const { t } = useT()
  const isDark = useTheme().mode === "dark"

  const content = (
    <View className="items-center justify-center gap-2 py-4">
      <Avatar
        size="lg"
        name={name ?? undefined}
        src={image ?? undefined}
        decorative
      />
      <View className="items-center">
        {name ? (
          <Typography
            variant="heading-20"
            color="text"
            className="text-center font-semibold"
          >
            {name}
          </Typography>
        ) : null}
        {subtitle ? (
          <Typography
            variant="caption-12"
            color="text-muted"
            className="mt-0.5 text-center"
          >
            {subtitle}
          </Typography>
        ) : null}
      </View>
      {onPress ? (
        <View className="mt-1 flex-row items-center gap-1">
          <Typography variant="caption-12-medium" color="brand-text">
            {t("common.profile.viewProfile")}
          </Typography>
          <Icon name="ChevronRight" size={14} color="brand-text" />
        </View>
      ) : null}
    </View>
  )

  if (onPress) {
    return (
      <Button
        variant="ghost"
        onPress={onPress}
        accessibilityRole="link"
        accessibilityLabel={`${t("common.profile.title")}, ${name ?? t("common.profile.teamMember")}`}
        testID={testID}
        style={({ pressed }) => ({
          backgroundColor: pressed
            ? isDark
              ? "rgba(255, 255, 255, 0.06)"
              : "rgba(0, 0, 0, 0.04)"
            : "transparent",
          transform: [{ scale: 1 }],
          borderRadius: 16,
        })}
        className="w-full rounded-card px-0 py-0"
      >
        {content}
      </Button>
    )
  }

  return <View testID={testID}>{content}</View>
}

import { Button } from "@krew/ui-native/components/button"
import { Icon } from "@krew/ui-native/components/icon"
import { Switch } from "@krew/ui-native/components/switch"
import { Typography } from "@krew/ui-native/components/typography"
import { useTheme } from "@krew/ui-native/theme"
import { View } from "react-native"

import type { SettingRowProps } from "../types"

const ROW_HORIZONTAL_INSET = 10

export function SettingRow(props: SettingRowProps) {
  const isDark = useTheme().mode === "dark"
  const {
    icon,
    title,
    disabled = false,
    accessibilityLabel,
    testID = `setting-row-${title.toLowerCase().replace(/\s+/g, "-")}`,
  } = props

  if (props.variant === "switch") {
    return (
      <View
        testID={testID}
        className="min-h-[52px] flex-row items-center justify-between self-stretch py-2.5"
        style={{
          marginLeft: -ROW_HORIZONTAL_INSET,
          marginRight: -ROW_HORIZONTAL_INSET,
          paddingLeft: ROW_HORIZONTAL_INSET,
          paddingRight: ROW_HORIZONTAL_INSET,
        }}
      >
        <View className="flex-row items-center gap-3">
          <View className="h-9 w-9 items-center justify-center rounded-button border border-border bg-surface">
            <Icon name={icon} size={18} color="text" />
          </View>
          <Typography variant="body-14-medium" color="text">
            {title}
          </Typography>
        </View>

        <Switch
          checked={props.checked}
          onCheckedChange={props.onCheckedChange}
          disabled={disabled}
          accessibilityLabel={accessibilityLabel ?? title}
          testID={`${testID}-switch`}
        />
      </View>
    )
  }

  const { value, onPress } = props

  return (
    <Button
      variant="ghost"
      disabled={disabled}
      onPress={onPress}
      accessibilityLabel={
        accessibilityLabel ?? `${title}${value ? `, ${value}` : ""}`
      }
      testID={testID}
      style={({ pressed }) => ({
        marginLeft: -ROW_HORIZONTAL_INSET,
        marginRight: -ROW_HORIZONTAL_INSET,
        paddingLeft: ROW_HORIZONTAL_INSET,
        paddingRight: ROW_HORIZONTAL_INSET,
        borderRadius: 10,
        opacity: 1,
        transform: [{ scale: 1 }],
        justifyContent: "space-between",
        backgroundColor: pressed
          ? isDark
            ? "rgba(255, 255, 255, 0.08)"
            : "rgba(0, 0, 0, 0.05)"
          : "transparent",
      })}
      className="min-h-[52px] flex-row items-center justify-between self-stretch py-2.5"
    >
      <View className="flex-row items-center gap-3">
        <View className="h-9 w-9 items-center justify-center rounded-button border border-border bg-surface">
          <Icon name={icon} size={18} color="text" />
        </View>
        <Typography variant="body-14-medium" color="text">
          {title}
        </Typography>
      </View>

      <View className="flex-row items-center gap-2">
        {value ? (
          <Typography variant="body-14" color="text-muted">
            {value}
          </Typography>
        ) : null}
        <Icon name="ChevronRight" size={18} color="text-muted" />
      </View>
    </Button>
  )
}

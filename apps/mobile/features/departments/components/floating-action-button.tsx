import { Button } from "@krew/ui-native/components/button"
import { Icon, type IconName } from "@krew/ui-native/components/icon"
import {
  Platform,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from "react-native"

export interface FloatingActionButtonProps {
  onPress?: () => void
  icon?: IconName
  accessibilityLabel?: string
  testID?: string
  className?: string
  style?: StyleProp<ViewStyle>
}

const styles = StyleSheet.create({
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 0,
    paddingVertical: 0,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
})

export function FloatingActionButton({
  onPress,
  icon = "Plus",
  accessibilityLabel,
  testID = "floating-action-button",
  className,
  style,
}: FloatingActionButtonProps) {
  return (
    <Button
      variant="primary"
      size="md"
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      className={[
        "rounded-full bg-brand-strong items-center justify-center p-0",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={[styles.fab, style]}
    >
      <Icon name={icon} size={24} color="surface" />
    </Button>
  )
}

import { type ColorName, colors } from "@krew/tokens"
import * as React from "react"
import {
  ActivityIndicator,
  type GestureResponderEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  useColorScheme,
  type ViewStyle,
} from "react-native"
import { Icon, type IconName } from "./icon"
import { Typography, type TypographyVariant } from "./typography"

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive"
export type ButtonSize = "sm" | "md" | "lg"
export type ButtonLoadingPosition = "left" | "right"

export const BUTTON_ICON_SIZES: Record<ButtonSize, number> = {
  sm: 20,
  md: 20,
  lg: 22,
}

export const BUTTON_TYPOGRAPHY_VARIANTS: Record<ButtonSize, TypographyVariant> =
  {
    sm: "caption-12-medium",
    md: "body-14-medium",
    lg: "subhead-16",
  }

export const BUTTON_CONTENT_COLORS: Record<ButtonVariant, ColorName> = {
  primary: "surface",
  secondary: "text",
  ghost: "brand-text",
  destructive: "status-rejected",
}

export const BUTTON_SPINNER_COLORS: Record<ButtonVariant, string> = {
  primary: colors.surface.light,
  secondary: colors.text.light,
  ghost: colors["brand-text"].light,
  destructive: colors["status-rejected"].light,
}

export const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-brand-strong active:opacity-85 active:scale-[0.98]",
  secondary:
    "bg-surface border border-border active:opacity-85 active:scale-[0.98]",
  ghost:
    "bg-transparent active:bg-brand-soft active:opacity-85 active:scale-[0.98]",
  destructive: "bg-status-rejected-bg active:opacity-85 active:scale-[0.98]",
}

export const VARIANT_DISABLED_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-border opacity-50",
  secondary: "bg-border opacity-50 border-transparent",
  ghost: "bg-transparent opacity-50",
  destructive: "bg-border opacity-50",
}

export const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[36px] px-3.5 py-2 gap-1.5",
  md: "min-h-[44px] px-[18px] py-2.5 gap-2",
  lg: "min-h-[52px] px-6 py-3.5 gap-2.5",
}

export interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  label?: string
  icon?: IconName
  iconPosition?: "left" | "right"
  loading?: boolean
  loadingPosition?: ButtonLoadingPosition
  disabled?: boolean
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
  testID?: string
  style?:
    | StyleProp<ViewStyle>
    | ((state: { pressed: boolean }) => StyleProp<ViewStyle>)
  className?: string
  children?: React.ReactNode
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
})

export function Button({
  variant = "primary",
  size = "md",
  label,
  icon,
  iconPosition = "left",
  loading = false,
  loadingPosition = "left",
  disabled = false,
  onPress,
  accessibilityLabel,
  testID,
  style,
  className,
  children,
}: ButtonProps) {
  const isDark = useColorScheme() === "dark"
  const isDisabled = disabled || loading
  const typographyVariant = BUTTON_TYPOGRAPHY_VARIANTS[size]
  const contentColor: ColorName = isDisabled
    ? "text-muted"
    : variant === "primary"
      ? isDark
        ? "bg"
        : "surface"
      : BUTTON_CONTENT_COLORS[variant]
  const spinnerColor = isDisabled
    ? isDark
      ? colors["text-muted"].dark
      : colors["text-muted"].light
    : variant === "primary"
      ? isDark
        ? colors.bg.dark
        : colors.surface.light
      : isDark
        ? colors[BUTTON_CONTENT_COLORS[variant]].dark
        : colors[BUTTON_CONTENT_COLORS[variant]].light
  const iconSize = BUTTON_ICON_SIZES[size]

  const variantClass = isDisabled
    ? VARIANT_DISABLED_CLASSES[variant]
    : VARIANT_CLASSES[variant]

  const combinedClassName = [
    "rounded-button flex-row items-center justify-center",
    SIZE_CLASSES[size],
    variantClass,
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const renderIndicator = (key: string) => (
    <ActivityIndicator
      key={key}
      size="small"
      color={spinnerColor}
      testID="button-spinner"
    />
  )

  const showLeftIndicator = loading && loadingPosition === "left"
  const showRightIndicator = loading && loadingPosition === "right"
  const showLeftIcon = !showLeftIndicator && icon && iconPosition === "left"
  const showRightIcon = !showRightIndicator && icon && iconPosition === "right"

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      accessibilityLabel={accessibilityLabel ?? label}
      disabled={isDisabled}
      onPress={onPress}
      testID={testID}
      className={combinedClassName}
      style={({ pressed }) => [
        pressed && !isDisabled && styles.pressed,
        typeof style === "function" ? style({ pressed }) : style,
      ]}
    >
      {children
        ? loading
          ? [
              showLeftIndicator ? renderIndicator("button-spinner-left") : null,
              children,
              showRightIndicator
                ? renderIndicator("button-spinner-right")
                : null,
            ].filter(Boolean)
          : children
        : [
            showLeftIndicator ? renderIndicator("button-spinner-left") : null,
            showLeftIcon ? (
              <Icon
                key="button-icon-left"
                name={icon}
                size={iconSize}
                color={contentColor}
              />
            ) : null,
            label ? (
              <Typography
                key="button-label"
                variant={typographyVariant}
                color={contentColor}
              >
                {label}
              </Typography>
            ) : null,
            showRightIcon ? (
              <Icon
                key="button-icon-right"
                name={icon}
                size={iconSize}
                color={contentColor}
              />
            ) : null,
            showRightIndicator ? renderIndicator("button-spinner-right") : null,
          ].filter(Boolean)}
    </Pressable>
  )
}

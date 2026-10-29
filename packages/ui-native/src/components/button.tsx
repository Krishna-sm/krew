import { type ColorName, colors } from "@krew/tokens"
import * as React from "react"
import {
  ActivityIndicator,
  type GestureResponderEvent,
  Pressable,
  type TextProps as RNTextProps,
  type StyleProp,
  StyleSheet,
  useColorScheme,
  type ViewStyle,
} from "react-native"
import { Icon, type IconName, type IconSize } from "./icon"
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
  primary: "bg-brand-strong",
  secondary: "bg-surface border border-border",
  ghost: "bg-transparent",
  destructive: "bg-status-rejected-bg",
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

export interface ButtonContextValue {
  variant: ButtonVariant
  size: ButtonSize
  disabled: boolean
  loading: boolean
  contentColor: ColorName
  iconSize: number
  className?: string
}

export const ButtonContext = React.createContext<ButtonContextValue | null>(
  null
)

export function useButtonContext(): ButtonContextValue {
  const context = React.useContext(ButtonContext)
  if (!context) {
    throw new Error("[Button] Subcomponents must be used within a <Button>.")
  }
  return context
}

export interface ButtonLabelProps extends RNTextProps {
  className?: string
}

export function ButtonLabel({
  children,
  className,
  style,
  testID = "button-label",
  ...props
}: ButtonLabelProps) {
  const context = useButtonContext()
  const typographyVariant = BUTTON_TYPOGRAPHY_VARIANTS[context.size]
  const combinedClassName = ["font-medium", className].filter(Boolean).join(" ")

  return (
    <Typography
      variant={typographyVariant}
      color={context.contentColor}
      className={combinedClassName}
      style={style}
      testID={testID}
      {...props}
    >
      {children}
    </Typography>
  )
}

export interface ButtonIconProps {
  name: IconName
  size?: number | IconSize
  color?: ColorName
  className?: string
  testID?: string
}

export function ButtonIcon({
  name,
  size,
  color,
  className,
  testID = "button-icon",
}: ButtonIconProps) {
  const context = useButtonContext()
  const resolvedSize = size ?? context.iconSize
  const resolvedColor = color ?? context.contentColor

  return (
    <Icon
      name={name}
      size={resolvedSize}
      color={resolvedColor}
      className={className}
      testID={testID}
    />
  )
}

export interface ButtonProps {
  variant?: ButtonVariant
  size?: ButtonSize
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

export function ButtonRoot({
  variant = "primary",
  size = "md",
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
  // NativeWind drops a function `style` on a Pressable that also has a
  // className, so track the pressed state here and pass a plain style array.
  const [pressed, setPressed] = React.useState(false)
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

  const contextValue = React.useMemo<ButtonContextValue>(
    () => ({
      variant,
      size,
      disabled: isDisabled,
      loading,
      contentColor,
      iconSize,
      className,
    }),
    [variant, size, isDisabled, loading, contentColor, iconSize, className]
  )

  const renderedContent =
    typeof children === "string" ? (
      <ButtonLabel>{children}</ButtonLabel>
    ) : (
      children
    )

  return (
    <ButtonContext.Provider value={contextValue}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
        accessibilityLabel={
          accessibilityLabel ??
          (typeof children === "string" ? children : undefined)
        }
        disabled={isDisabled}
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        testID={testID}
        className={combinedClassName}
        style={[
          pressed &&
            !isDisabled && [
              styles.pressed,
              variant === "ghost" && {
                backgroundColor:
                  colors["brand-soft"][isDark ? "dark" : "light"],
              },
            ],
          typeof style === "function" ? style({ pressed }) : style,
        ]}
      >
        {showLeftIndicator ? renderIndicator("button-spinner-left") : null}
        {renderedContent}
        {showRightIndicator ? renderIndicator("button-spinner-right") : null}
      </Pressable>
    </ButtonContext.Provider>
  )
}

export type ButtonComponent = typeof ButtonRoot & {
  Label: typeof ButtonLabel
  Icon: typeof ButtonIcon
}

export const Button: ButtonComponent = Object.assign(ButtonRoot, {
  Label: ButtonLabel,
  Icon: ButtonIcon,
})

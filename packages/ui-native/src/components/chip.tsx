import type { ChipSize, ChipVariant } from "@krew/ui-shared/chip"
import type { IconSize } from "@krew/ui-shared/icon"
import { type ColorName } from "@krew/ui-shared/tokens"
import * as React from "react"
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  type TextProps,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native"
import { Icon, type IconName } from "./icon"
import { Typography, type TypographyVariant } from "./typography"

export interface ChipContextValue {
  variant: ChipVariant
  size: ChipSize
  selected: boolean
  disabled: boolean
  contentColor: ColorName
  typographyVariant: TypographyVariant
  iconSize: IconSize
  closeIconSize: IconSize
}

export const ChipContext = React.createContext<ChipContextValue | null>(null)

export function useChipContext(): ChipContextValue {
  const context = React.useContext(ChipContext)
  if (!context) {
    throw new Error("[Chip] Subcomponents must be used within a <Chip>.")
  }
  return context
}

export const CHIP_VARIANT_CLASSES: Record<
  ChipVariant,
  { default: string; selected?: string }
> = {
  filter: {
    default: "bg-surface border border-border",
    selected: "bg-brand border border-brand",
  },
  input: {
    default: "bg-surface border border-border",
  },
  ghost: {
    default: "bg-transparent border border-transparent",
  },
  outline: {
    default: "bg-transparent border border-border",
  },
}

export const CHIP_CONTENT_COLORS: Record<
  ChipVariant,
  { default: ColorName; selected?: ColorName }
> = {
  filter: {
    default: "text-muted",
    selected: "surface",
  },
  input: {
    default: "text",
  },
  ghost: {
    default: "brand-text",
  },
  outline: {
    default: "text",
  },
}

export const CHIP_SIZE_CLASSES: Record<
  ChipSize,
  { normal: string; withRemove: string }
> = {
  sm: {
    normal: "min-h-[28px] h-7 px-2.5 gap-1",
    withRemove: "min-h-[28px] h-7 pl-2.5 pr-1.5 gap-1",
  },
  md: {
    normal: "min-h-[32px] h-8 px-3.5 gap-1.5",
    withRemove: "min-h-[32px] h-8 pl-3 pr-2 gap-1.5",
  },
}

export const CHIP_TYPOGRAPHY_VARIANTS: Record<ChipSize, TypographyVariant> = {
  sm: "caption-12-medium",
  md: "body-14-medium",
}

export const CHIP_ICON_SIZES: Record<
  ChipSize,
  { leading: IconSize; close: IconSize }
> = {
  sm: { leading: 14, close: 12 },
  md: { leading: 16, close: 14 },
}

export interface ChipLabelProps extends TextProps {
  children?: React.ReactNode
  color?: ColorName
  className?: string
  testID?: string
}

function ChipLabel({
  children,
  color,
  className,
  style,
  testID = "chip-label",
  ...props
}: ChipLabelProps) {
  const context = React.useContext(ChipContext)
  const resolvedColor = color ?? context?.contentColor ?? "text"
  const resolvedVariant = context?.typographyVariant ?? "body-14-medium"

  return (
    <Typography
      variant={resolvedVariant}
      color={resolvedColor}
      className={className}
      style={style}
      testID={testID}
      {...props}
    >
      {children}
    </Typography>
  )
}
ChipLabel.__chipSubcomponent = "label" as const

export interface ChipIconProps {
  name: IconName
  size?: IconSize
  color?: ColorName
  className?: string
  testID?: string
}

function ChipIcon({
  name,
  size,
  color,
  className,
  testID = "chip-icon",
}: ChipIconProps) {
  const context = React.useContext(ChipContext)
  const resolvedSize = size ?? context?.iconSize ?? 16
  const resolvedColor = color ?? context?.contentColor ?? "text"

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
ChipIcon.__chipSubcomponent = "icon" as const

export interface ChipCloseButtonProps extends ViewProps {
  onPress?: (event: GestureResponderEvent) => void
  accessibilityLabel?: string
  testID?: string
  size?: IconSize
  color?: ColorName
  className?: string
}

function ChipCloseButton({
  onPress,
  accessibilityLabel = "Remove",
  testID = "chip-remove-button",
  size,
  color,
  className,
  style,
  ...props
}: ChipCloseButtonProps) {
  const context = React.useContext(ChipContext)
  const resolvedSize = size ?? context?.closeIconSize ?? 14
  const resolvedColor =
    color ??
    (context?.selected && context?.variant === "filter"
      ? "surface"
      : "text-muted")

  const combinedClass = [
    "items-center justify-center rounded-full p-0.5 active:opacity-60",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      testID={testID}
      className={combinedClass}
      style={style}
      {...props}
    >
      <Icon name="X" size={resolvedSize} color={resolvedColor} />
    </Pressable>
  )
}
ChipCloseButton.__chipSubcomponent = "closeButton" as const

export interface ChipProps extends Omit<PressableProps, "children" | "style"> {
  label?: string
  selected?: boolean
  variant?: ChipVariant
  size?: ChipSize
  icon?: IconName | React.ReactNode
  onPress?: (event: GestureResponderEvent) => void
  onRemove?: () => void
  removeAccessibilityLabel?: string
  disabled?: boolean
  className?: string
  style?: StyleProp<ViewStyle>
  testID?: string
  children?: React.ReactNode
}

function ChipRoot({
  label,
  selected = false,
  variant = "filter",
  size = "md",
  icon,
  onPress,
  onRemove,
  removeAccessibilityLabel,
  disabled = false,
  className,
  style,
  testID = "chip",
  accessibilityRole,
  accessibilityLabel,
  children,
  ...props
}: ChipProps) {
  const hasRemove = Boolean(onRemove)
  const isSelected = variant === "filter" && selected

  const contentColor = isSelected
    ? (CHIP_CONTENT_COLORS[variant].selected ?? "surface")
    : CHIP_CONTENT_COLORS[variant].default

  const variantClass = isSelected
    ? (CHIP_VARIANT_CLASSES[variant].selected ??
      CHIP_VARIANT_CLASSES[variant].default)
    : CHIP_VARIANT_CLASSES[variant].default

  const sizeClass = hasRemove
    ? CHIP_SIZE_CLASSES[size].withRemove
    : CHIP_SIZE_CLASSES[size].normal

  const typographyVariant = CHIP_TYPOGRAPHY_VARIANTS[size]
  const iconSizes = CHIP_ICON_SIZES[size]

  const contextValue: ChipContextValue = React.useMemo(
    () => ({
      variant,
      size,
      selected: isSelected,
      disabled,
      contentColor,
      typographyVariant,
      iconSize: iconSizes.leading,
      closeIconSize: iconSizes.close,
    }),
    [
      variant,
      size,
      isSelected,
      disabled,
      contentColor,
      typographyVariant,
      iconSizes,
    ]
  )

  const combinedClass = [
    "rounded-chip flex-row items-center justify-center select-none",
    variantClass,
    sizeClass,
    disabled ? "opacity-50" : onPress ? "active:opacity-80" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const resolvedRole =
    accessibilityRole ??
    (variant === "filter" ? "togglebutton" : onPress ? "button" : undefined)

  const resolvedAccessibilityState =
    variant === "filter" ? { selected: isSelected, disabled } : { disabled }

  const renderedContent = children ? (
    children
  ) : (
    <>
      {icon &&
        (typeof icon === "string" ? (
          <ChipIcon name={icon as IconName} testID="chip-leading-icon" />
        ) : (
          icon
        ))}
      {label && <ChipLabel testID="chip-label">{label}</ChipLabel>}
      {hasRemove && (
        <ChipCloseButton
          onPress={(e) => {
            e?.stopPropagation?.()
            onRemove?.()
          }}
          accessibilityLabel={removeAccessibilityLabel}
        />
      )}
    </>
  )

  const content = (
    <ChipContext.Provider value={contextValue}>
      {renderedContent}
    </ChipContext.Provider>
  )

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        disabled={disabled}
        accessibilityRole={resolvedRole}
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={resolvedAccessibilityState}
        className={combinedClass}
        style={style}
        testID={testID}
        {...props}
      >
        {content}
      </Pressable>
    )
  }

  return (
    <View
      accessibilityRole={resolvedRole}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={resolvedAccessibilityState}
      className={combinedClass}
      style={style}
      testID={testID}
    >
      {content}
    </View>
  )
}

export type ChipComponent = typeof ChipRoot & {
  Label: typeof ChipLabel
  Icon: typeof ChipIcon
  CloseButton: typeof ChipCloseButton
}

export const Chip: ChipComponent = Object.assign(ChipRoot, {
  Label: ChipLabel,
  Icon: ChipIcon,
  CloseButton: ChipCloseButton,
})

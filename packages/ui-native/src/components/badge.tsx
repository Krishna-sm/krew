import { type ColorName } from "@krew/tokens"
import * as React from "react"
import {
  type StyleProp,
  type TextProps,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native"
import { Icon, type IconName, type IconSize } from "./icon"
import { Typography } from "./typography"

export type BadgeVariant = "success" | "warning" | "danger" | "info" | "neutral"

export const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-status-approved-bg",
  warning: "bg-status-pending-bg",
  danger: "bg-status-rejected-bg",
  info: "bg-status-upcoming-bg",
  neutral: "bg-status-holiday-bg",
}

export const BADGE_DOT_CLASSES: Record<BadgeVariant, string> = {
  success: "bg-status-approved",
  warning: "bg-status-pending",
  danger: "bg-status-rejected",
  info: "bg-status-upcoming",
  neutral: "bg-status-holiday",
}

export const BADGE_CONTENT_COLORS: Record<BadgeVariant, ColorName> = {
  success: "status-approved",
  warning: "status-pending",
  danger: "status-rejected",
  info: "status-upcoming",
  neutral: "status-holiday",
}

export interface BadgeDotProps extends ViewProps {
  dotClass?: string
  className?: string
  testID?: string
}

function BadgeDot({
  className,
  style,
  dotClass,
  testID = "badge-dot",
  ...props
}: BadgeDotProps) {
  if (!dotClass) {
    throw new Error("[Badge] Subcomponents must be used within a <Badge>.")
  }

  const combinedClassName = [
    "h-1.5 w-1.5 rounded-full shrink-0",
    dotClass,
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View
      className={combinedClassName}
      style={style}
      testID={testID}
      {...props}
    />
  )
}
BadgeDot.__badgeSubcomponent = "dot" as const

export interface BadgeLabelProps extends TextProps {
  children?: React.ReactNode
  color?: ColorName
  className?: string
  testID?: string
}

function BadgeLabel({
  children,
  color,
  className,
  style,
  testID = "badge-label",
  ...props
}: BadgeLabelProps) {
  if (!color) {
    throw new Error("[Badge] Subcomponents must be used within a <Badge>.")
  }

  return (
    <Typography
      variant="caption-12-medium"
      color={color}
      className={className}
      style={style}
      testID={testID}
      {...props}
    >
      {children}
    </Typography>
  )
}
BadgeLabel.__badgeSubcomponent = "label" as const

export interface BadgeIconProps {
  name: IconName
  size?: IconSize
  color?: ColorName
  className?: string
  testID?: string
}

function BadgeIcon({
  name,
  size = 14,
  color,
  className,
  testID = "badge-icon",
}: BadgeIconProps) {
  if (!color) {
    throw new Error("[Badge] Subcomponents must be used within a <Badge>.")
  }

  return (
    <Icon
      name={name}
      size={size}
      color={color}
      className={className}
      testID={testID}
    />
  )
}
BadgeIcon.__badgeSubcomponent = "icon" as const

export interface BadgeProps extends ViewProps {
  variant?: BadgeVariant
  label?: string
  icon?: IconName
  dot?: boolean
  className?: string
  testID?: string
  style?: StyleProp<ViewStyle>
  children?: React.ReactNode
}

function BadgeRoot({
  variant = "neutral",
  label,
  icon,
  dot,
  className,
  testID,
  style,
  children,
  ...props
}: BadgeProps) {
  const contentColor = BADGE_CONTENT_COLORS[variant]
  const dotClass = BADGE_DOT_CLASSES[variant]
  const variantClass = BADGE_VARIANT_CLASSES[variant]

  const combinedClassName = [
    "rounded-chip flex-row items-center justify-center min-h-[24px] px-2 py-0.5 gap-1.5 select-none",
    variantClass,
    className,
  ]
    .filter(Boolean)
    .join(" ")

  let renderedChildren: React.ReactNode = children

  if (typeof children === "string" || typeof children === "number") {
    renderedChildren = (
      <BadgeLabel color={contentColor} testID="badge-label">
        {children}
      </BadgeLabel>
    )
  } else if (children) {
    renderedChildren = React.Children.map(children, (child) => {
      if (typeof child === "string" || typeof child === "number") {
        return (
          <BadgeLabel color={contentColor} testID="badge-label">
            {child}
          </BadgeLabel>
        )
      }
      if (!React.isValidElement(child)) return null
      const childType = child.type as { __badgeSubcomponent?: string }

      if (childType === BadgeDot || childType.__badgeSubcomponent === "dot") {
        const existingClass = (child.props as BadgeDotProps).className
        const mergedClass = [dotClass, existingClass].filter(Boolean).join(" ")
        return React.cloneElement(child as React.ReactElement<BadgeDotProps>, {
          dotClass: (child.props as BadgeDotProps).dotClass ?? dotClass,
          className: mergedClass,
          testID: (child.props as BadgeDotProps).testID ?? "badge-dot",
        })
      }
      if (
        childType === BadgeLabel ||
        childType.__badgeSubcomponent === "label"
      ) {
        return React.cloneElement(
          child as React.ReactElement<BadgeLabelProps>,
          {
            color: (child.props as BadgeLabelProps).color ?? contentColor,
            testID: (child.props as BadgeLabelProps).testID ?? "badge-label",
          }
        )
      }
      if (childType === BadgeIcon || childType.__badgeSubcomponent === "icon") {
        return React.cloneElement(child as React.ReactElement<BadgeIconProps>, {
          color: (child.props as BadgeIconProps).color ?? contentColor,
          testID: (child.props as BadgeIconProps).testID ?? "badge-icon",
        })
      }
      return child
    })
  } else {
    renderedChildren = [
      dot ? (
        <BadgeDot
          key="badge-dot"
          dotClass={dotClass}
          className={dotClass}
          testID="badge-dot"
        />
      ) : null,
      icon ? (
        <BadgeIcon
          key="badge-icon"
          name={icon}
          color={contentColor}
          testID="badge-icon"
        />
      ) : null,
      label ? (
        <BadgeLabel key="badge-label" color={contentColor} testID="badge-label">
          {label}
        </BadgeLabel>
      ) : null,
    ].filter(Boolean)
  }

  return (
    <View
      accessibilityRole="text"
      testID={testID}
      className={combinedClassName}
      style={style}
      {...props}
    >
      {renderedChildren}
    </View>
  )
}

export type BadgeComponent = typeof BadgeRoot & {
  Dot: (props: BadgeDotProps) => React.ReactElement | null
  Label: (props: BadgeLabelProps) => React.ReactElement | null
  Icon: (props: BadgeIconProps) => React.ReactElement | null
}

export const Badge: BadgeComponent = Object.assign(BadgeRoot, {
  Dot: BadgeDot,
  Label: BadgeLabel,
  Icon: BadgeIcon,
})

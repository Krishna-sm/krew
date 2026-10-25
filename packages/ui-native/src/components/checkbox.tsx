import * as React from "react"
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  useColorScheme,
  View,
  type ViewProps,
} from "react-native"
import { Icon } from "./icon"
import { Typography } from "./typography"

export interface CheckboxProps extends Omit<PressableProps, "children"> {
  checked?: boolean
  defaultChecked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  onCheckedChange?: (checked: boolean) => void
  className?: string
  children?: React.ReactNode
  testID?: string
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function CheckboxRoot({
  checked: controlledChecked,
  defaultChecked = false,
  indeterminate = false,
  disabled = false,
  onCheckedChange,
  className,
  style,
  children,
  testID = "checkbox-root",
  accessibilityLabel,
  accessibilityHint,
  onPress,
  ...props
}: CheckboxProps) {
  const isChecked =
    controlledChecked !== undefined ? controlledChecked : defaultChecked

  const handlePress = (e?: GestureResponderEvent) => {
    if (disabled) return
    if (e && onPress) {
      onPress(e)
    }
    onCheckedChange?.(!isChecked)
  }

  const defaultHitSlop = { top: 12, bottom: 12, left: 12, right: 12 }

  const combinedClassName = [
    "flex-row items-center gap-2.5",
    disabled ? "opacity-50" : "active:opacity-85",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const mappedChildren = children ? (
    React.Children.map(children, (child) => {
      if (!React.isValidElement(child)) return child
      const childType = child.type as { __checkboxPart?: string }
      if (
        child.type === CheckboxIndicator ||
        childType?.__checkboxPart === "indicator"
      ) {
        const indicatorProps = child.props as CheckboxIndicatorProps
        const finalChecked = indicatorProps.checked ?? isChecked
        const finalIndeterminate = indicatorProps.indeterminate ?? indeterminate
        const finalDisabled = indicatorProps.disabled ?? disabled

        const stateClasses = finalDisabled
          ? "border border-border bg-border opacity-50"
          : finalChecked || finalIndeterminate
            ? "bg-brand-strong border border-transparent"
            : "border border-border bg-surface"

        return React.cloneElement(
          child as React.ReactElement<CheckboxIndicatorProps>,
          {
            checked: finalChecked,
            indeterminate: finalIndeterminate,
            disabled: finalDisabled,
            testID: indicatorProps.testID ?? "checkbox-indicator",
            className: [
              "h-5 w-5 rounded-[4px] items-center justify-center",
              stateClasses,
              indicatorProps.className,
            ]
              .filter(Boolean)
              .join(" "),
          }
        )
      }
      if (
        child.type === CheckboxLabel ||
        childType?.__checkboxPart === "label"
      ) {
        const labelProps = child.props as CheckboxLabelProps
        return React.cloneElement(
          child as React.ReactElement<CheckboxLabelProps>,
          {
            disabled: labelProps.disabled ?? disabled,
            testID: labelProps.testID ?? "checkbox-label",
          }
        )
      }
      return child
    })
  ) : (
    <CheckboxIndicator
      checked={isChecked}
      indeterminate={indeterminate}
      disabled={disabled}
      testID="checkbox-indicator"
    />
  )

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{
        checked: indeterminate ? "mixed" : isChecked,
        disabled,
      }}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      hitSlop={defaultHitSlop}
      disabled={disabled}
      onPress={handlePress}
      className={combinedClassName}
      style={style}
      testID={testID}
      {...props}
    >
      {mappedChildren}
    </Pressable>
  )
}
CheckboxRoot.__checkboxPart = "root" as const

export interface CheckboxIndicatorProps extends ViewProps {
  checked?: boolean
  indeterminate?: boolean
  disabled?: boolean
  className?: string
  testID?: string
}

export function CheckboxIndicator({
  checked = false,
  indeterminate = false,
  disabled = false,
  className,
  style,
  testID = "checkbox-indicator",
  ...props
}: CheckboxIndicatorProps) {
  const colorScheme = useColorScheme()
  const iconColor = colorScheme === "dark" ? "bg" : "surface"

  const stateClasses = disabled
    ? "border border-border bg-border opacity-50"
    : checked || indeterminate
      ? "bg-brand-strong border border-transparent"
      : "border border-border bg-surface"

  const combinedClassName = [
    "h-5 w-5 rounded-[4px] items-center justify-center",
    stateClasses,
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
    >
      {indeterminate ? (
        <Icon name="Minus" size={14} color={iconColor} />
      ) : checked ? (
        <Icon name="Check" size={14} color={iconColor} />
      ) : null}
    </View>
  )
}
CheckboxIndicator.__checkboxPart = "indicator" as const

export interface CheckboxLabelProps extends ViewProps {
  disabled?: boolean
  className?: string
  children?: React.ReactNode
  testID?: string
}

export function CheckboxLabel({
  disabled = false,
  className,
  children,
  testID = "checkbox-label",
  ...props
}: CheckboxLabelProps) {
  return (
    <View className={className} testID={testID} {...props}>
      <Typography variant="body-14" color={disabled ? "text-muted" : "text"}>
        {children}
      </Typography>
    </View>
  )
}
CheckboxLabel.__checkboxPart = "label" as const

export type CheckboxComponent = typeof CheckboxRoot & {
  Indicator: typeof CheckboxIndicator
  Label: typeof CheckboxLabel
  __checkboxPart?: string
}

export const Checkbox: CheckboxComponent = Object.assign(CheckboxRoot, {
  Indicator: CheckboxIndicator,
  Label: CheckboxLabel,
  __checkboxPart: "root" as const,
})

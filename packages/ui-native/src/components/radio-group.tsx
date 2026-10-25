import * as React from "react"
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  View,
  type ViewProps,
} from "react-native"
import { Typography } from "./typography"

export interface RadioGroupProps<T extends string = string> extends ViewProps {
  value?: T
  defaultValue?: T
  onValueChange?: (value: T) => void
  disabled?: boolean
  orientation?: "horizontal" | "vertical"
  className?: string
  children?: React.ReactNode
  testID?: string
  accessibilityLabel?: string
}

export function RadioGroupRoot<T extends string = string>({
  value: controlledValue,
  defaultValue,
  onValueChange,
  disabled = false,
  orientation = "vertical",
  className,
  children,
  testID = "radio-group",
  ...props
}: RadioGroupProps<T>) {
  const selectedValue =
    controlledValue !== undefined ? controlledValue : defaultValue

  const handleValueChange = (nextValue: string) => {
    if (disabled) return
    onValueChange?.(nextValue as T)
  }

  const defaultHitSlop = { top: 12, bottom: 12, left: 12, right: 12 }

  const combinedClassName = [
    "flex",
    orientation === "horizontal"
      ? "flex-row flex-wrap gap-5"
      : "flex-col gap-3",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const mappedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child
    const childType = child.type as { __radioPart?: string }
    if (child.type === RadioGroupItem || childType?.__radioPart === "item") {
      const itemProps = child.props as RadioGroupItemProps
      const isSelected = itemProps.value === selectedValue
      const isItemDisabled = Boolean(itemProps.disabled || disabled)
      return React.cloneElement(
        child as React.ReactElement<RadioGroupItemProps>,
        {
          selected: itemProps.selected ?? isSelected,
          disabled: isItemDisabled,
          accessibilityRole: "radio",
          accessibilityState: {
            checked: isSelected,
            disabled: isItemDisabled,
          },
          hitSlop: defaultHitSlop,
          className: [
            "flex-row items-center gap-2.5",
            isItemDisabled ? "opacity-50" : "active:opacity-85",
            itemProps.className,
          ]
            .filter(Boolean)
            .join(" "),
          onPress: () => !isItemDisabled && handleValueChange(itemProps.value),
          onSelect: () => handleValueChange(itemProps.value),
        }
      )
    }
    return child
  })

  return (
    <View className={combinedClassName} testID={testID} {...props}>
      {mappedChildren}
    </View>
  )
}
RadioGroupRoot.__radioPart = "root" as const

export interface RadioGroupItemProps extends Omit<PressableProps, "children"> {
  value: string
  disabled?: boolean
  selected?: boolean
  onSelect?: () => void
  className?: string
  children?: React.ReactNode
  testID?: string
  accessibilityLabel?: string
  accessibilityHint?: string
}

export function RadioGroupItem({
  value: _value,
  disabled = false,
  selected = false,
  onSelect,
  className,
  style,
  children,
  testID = "radio-item",
  accessibilityLabel,
  accessibilityHint,
  onPress,
  ...props
}: RadioGroupItemProps) {
  const defaultHitSlop = { top: 12, bottom: 12, left: 12, right: 12 }

  const handlePress = (e?: GestureResponderEvent) => {
    if (disabled) return
    if (e && onPress) {
      onPress(e)
    }
    onSelect?.()
  }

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
      const childType = child.type as { __radioPart?: string }
      if (
        child.type === RadioGroupIndicator ||
        childType?.__radioPart === "indicator"
      ) {
        const indicatorProps = child.props as RadioGroupIndicatorProps
        return React.cloneElement(
          child as React.ReactElement<RadioGroupIndicatorProps>,
          {
            selected: indicatorProps.selected ?? selected,
            disabled: indicatorProps.disabled ?? disabled,
            testID: indicatorProps.testID ?? "radio-indicator",
          }
        )
      }
      if (
        child.type === RadioGroupLabel ||
        childType?.__radioPart === "label"
      ) {
        const labelProps = child.props as RadioGroupLabelProps
        return React.cloneElement(
          child as React.ReactElement<RadioGroupLabelProps>,
          {
            disabled: labelProps.disabled ?? disabled,
            testID: labelProps.testID ?? "radio-label",
          }
        )
      }
      return child
    })
  ) : (
    <RadioGroupIndicator
      selected={selected}
      disabled={disabled}
      testID="radio-indicator"
    />
  )

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{
        checked: selected,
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
RadioGroupItem.__radioPart = "item" as const

export interface RadioGroupIndicatorProps extends ViewProps {
  selected?: boolean
  disabled?: boolean
  className?: string
  testID?: string
}

export function RadioGroupIndicator({
  selected = false,
  disabled = false,
  className,
  style,
  testID = "radio-indicator",
  ...props
}: RadioGroupIndicatorProps) {
  const stateClasses = disabled
    ? "border border-border bg-border opacity-50"
    : selected
      ? "bg-brand-strong border border-transparent"
      : "border border-border bg-surface"

  const combinedClassName = [
    "h-5 w-5 rounded-full items-center justify-center",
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
      {selected ? (
        <View
          testID="radio-bullet"
          className="h-2 w-2 rounded-full bg-surface dark:bg-bg"
        />
      ) : null}
    </View>
  )
}
RadioGroupIndicator.__radioPart = "indicator" as const

export interface RadioGroupLabelProps extends ViewProps {
  disabled?: boolean
  className?: string
  children?: React.ReactNode
  testID?: string
}

export function RadioGroupLabel({
  disabled = false,
  className,
  children,
  testID = "radio-label",
  ...props
}: RadioGroupLabelProps) {
  return (
    <View className={className} testID={testID} {...props}>
      <Typography variant="body-14" color={disabled ? "text-muted" : "text"}>
        {children}
      </Typography>
    </View>
  )
}
RadioGroupLabel.__radioPart = "label" as const

export type RadioGroupComponent = typeof RadioGroupRoot & {
  Item: typeof RadioGroupItem
  Indicator: typeof RadioGroupIndicator
  Label: typeof RadioGroupLabel
  __radioPart?: string
}

export const RadioGroup: RadioGroupComponent = Object.assign(RadioGroupRoot, {
  Item: RadioGroupItem,
  Indicator: RadioGroupIndicator,
  Label: RadioGroupLabel,
  __radioPart: "root" as const,
})

import { colors, typography } from "@krew/ui-shared/tokens"
import * as React from "react"
import {
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputProps,
  useColorScheme,
  View,
  type ViewProps,
  type ViewStyle,
} from "react-native"

export interface InputGroupProps extends ViewProps {
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  forceFocused?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  className?: string
  children?: React.ReactNode
}

export function InputGroupRoot({
  invalid,
  disabled,
  readOnly,
  forceFocused = false,
  accessibilityLabel,
  accessibilityHint,
  className,
  style,
  children,
  testID = "input-group",
  ...props
}: InputGroupProps) {
  const isInvalid = Boolean(invalid)
  const isDisabled = Boolean(disabled)
  const isReadOnly = Boolean(readOnly)
  const isFocused = Boolean(forceFocused)

  const baseClassName = [
    "relative min-h-[48px] h-12 w-full flex-row items-center gap-2 rounded-button border border-border bg-surface px-4",
    isDisabled && "bg-bg opacity-50",
    isReadOnly && "bg-bg",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  interface ChildPrimitiveProps {
    testID?: string
    className?: string
    inset?: "button" | "default"
    invalid?: boolean
    disabled?: boolean
    readOnly?: boolean
    children?: React.ReactNode
    [key: string]: unknown
  }

  // Map children to propagate states directly to InputGroup.Input
  const mappedChildren = React.Children.map(children, (child) => {
    if (!React.isValidElement(child)) return child
    const childType = child.type as { __inputPrimitive?: string }
    const childProps = child.props as ChildPrimitiveProps

    if (
      childType?.__inputPrimitive === "prefix" ||
      childProps.testID === "input-prefix"
    ) {
      return React.cloneElement(
        child as React.ReactElement<Record<string, unknown>>,
        {
          testID: childProps.testID ?? "input-prefix",
        }
      )
    }

    if (
      childType?.__inputPrimitive === "suffix" ||
      childProps.testID === "input-suffix"
    ) {
      const isButtonInset =
        (childProps as InputGroupSuffixProps).inset === "button"
      const existingClass = (childProps as InputGroupSuffixProps).className
      const mergedClass = [existingClass, isButtonInset ? "-mr-2.5" : ""]
        .filter(Boolean)
        .join(" ")

      return React.cloneElement(
        child as React.ReactElement<Record<string, unknown>>,
        {
          testID: childProps.testID ?? "input-suffix",
          className: mergedClass,
        }
      )
    }

    if (
      childType?.__inputPrimitive === "input" ||
      childProps.testID === "input-field"
    ) {
      return React.cloneElement(
        child as React.ReactElement<Record<string, unknown>>,
        {
          invalid: childProps.invalid ?? isInvalid,
          disabled: childProps.disabled ?? isDisabled,
          readOnly: childProps.readOnly ?? isReadOnly,
          accessibilityLabel:
            childProps.accessibilityLabel ?? accessibilityLabel,
          accessibilityHint: childProps.accessibilityHint ?? accessibilityHint,
          accessibilityState: { disabled: isDisabled },
          editable: !isDisabled && !isReadOnly,
          testID: childProps.testID ?? "input-field",
        }
      )
    }
    return child
  })

  return (
    <Pressable
      className={baseClassName}
      style={style as ViewStyle}
      testID={testID}
      accessibilityState={{ disabled: isDisabled }}
      {...props}
    >
      {mappedChildren}
      {isFocused && !isInvalid && !isReadOnly ? (
        <View
          key="focus-overlay"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          className="rounded-button border-[1.5px] border-brand"
          testID="input-focus-overlay"
        />
      ) : null}
      {isInvalid ? (
        <View
          key="error-overlay"
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          className="rounded-button border-[1.5px] border-status-rejected"
          testID="input-error-overlay"
        />
      ) : null}
    </Pressable>
  )
}
InputGroupRoot.__inputPrimitive = "group" as const

export interface InputGroupPrefixProps extends ViewProps {
  className?: string
  children?: React.ReactNode
}

export function InputGroupPrefix({
  className,
  children,
  testID = "input-prefix",
  ...props
}: InputGroupPrefixProps) {
  const combinedClassName = [
    "h-full flex-row items-center justify-center shrink-0 select-none",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View className={combinedClassName} testID={testID} {...props}>
      {children}
    </View>
  )
}
InputGroupPrefix.__inputPrimitive = "prefix" as const

export interface InputGroupSuffixProps extends ViewProps {
  inset?: "default" | "button"
  className?: string
  children?: React.ReactNode
}

export function InputGroupSuffix({
  inset = "default",
  className,
  children,
  testID = "input-suffix",
  ...props
}: InputGroupSuffixProps) {
  const combinedClassName = [
    "h-full flex-row items-center justify-center shrink-0 select-none",
    inset === "button" && "-mr-2.5",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View className={combinedClassName} testID={testID} {...props}>
      {children}
    </View>
  )
}
InputGroupSuffix.__inputPrimitive = "suffix" as const

export type TextInputHandle = React.ComponentRef<typeof TextInput>

export interface InputProps extends Omit<TextInputProps, "ref"> {
  ref?: React.Ref<TextInputHandle>
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  forceFocused?: boolean
  wrapperClassName?: string
  className?: string
}

export function InputGroupInput({
  ref,
  editable,
  invalid,
  disabled,
  readOnly,
  className,
  style,
  placeholderTextColor,
  cursorColor,
  selectionColor,
  onFocus,
  onBlur,
  accessibilityLabel,
  accessibilityHint,
  testID = "input-field",
  ...props
}: InputProps) {
  const isDark = useColorScheme() === "dark"
  const isDisabled = Boolean(disabled)
  const isReadOnly = Boolean(readOnly)

  const isEditable =
    editable !== undefined ? editable : !isDisabled && !isReadOnly

  const setRefs = (node: TextInputHandle | null) => {
    if (typeof ref === "function") {
      ref(node)
    } else if (ref && "current" in ref) {
      ;(ref as React.MutableRefObject<TextInputHandle | null>).current = node
    }
  }

  const resolvedPlaceholderColor =
    placeholderTextColor ??
    (isDark ? colors["text-muted"].dark : colors["text-muted"].light)

  const resolvedCursorColor =
    cursorColor ?? (isDark ? colors.brand.dark : colors.brand.light)

  const resolvedSelectionColor =
    selectionColor ??
    (isDark ? colors["brand-soft"].dark : colors["brand-soft"].light)

  const inputStyles = [
    {
      flex: 1,
      height: "100%",
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
      margin: 0,
      textAlignVertical: "center" as const,
      fontSize: typography["body-14"].fontSize,
      letterSpacing: typography["body-14"].letterSpacing,
      fontFamily: typography["body-14"].nativeFontFamily,
      color: isDark ? colors.text.dark : colors.text.light,
    },
    style,
  ]

  return (
    <TextInput
      ref={setRefs}
      editable={isEditable}
      placeholderTextColor={resolvedPlaceholderColor}
      cursorColor={resolvedCursorColor}
      selectionColor={resolvedSelectionColor}
      onFocus={onFocus}
      onBlur={onBlur}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled }}
      testID={testID}
      style={inputStyles}
      className={className}
      {...props}
    />
  )
}
InputGroupInput.__inputPrimitive = "input" as const

export type InputGroupComponent = typeof InputGroupRoot & {
  Prefix: typeof InputGroupPrefix
  Suffix: typeof InputGroupSuffix
  Input: typeof InputGroupInput
}

export const InputGroup: InputGroupComponent = Object.assign(InputGroupRoot, {
  Prefix: InputGroupPrefix,
  Suffix: InputGroupSuffix,
  Input: InputGroupInput,
})

export function Input({
  wrapperClassName,
  className,
  ref,
  invalid,
  disabled,
  readOnly,
  forceFocused = false,
  accessibilityLabel,
  accessibilityHint,
  testID,
  ...props
}: InputProps) {
  const inputChild = (
    <InputGroupInput
      key="input-field"
      ref={ref}
      className={className}
      invalid={invalid}
      disabled={disabled}
      readOnly={readOnly}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      testID="input-field"
      {...props}
    />
  )

  return InputGroupRoot({
    invalid,
    disabled,
    readOnly,
    forceFocused,
    accessibilityLabel,
    accessibilityHint,
    className: wrapperClassName,
    testID: testID ?? "input-group",
    children: inputChild,
  })
}
Input.__inputPrimitive = "input" as const

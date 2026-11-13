import {
  BottomSheetTextInput,
  useBottomSheetInternal,
} from "@gorhom/bottom-sheet"
import {
  clampMaxLength,
  formatCharacterCount,
  getCharacterCount,
  getCharacterLimitStatus,
} from "@krew/ui-shared/input-limit"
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

import { Typography } from "./typography"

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

  const hasHeight = className?.includes("h-")
  const hasDirection = className?.includes("flex-col")

  const baseClassName = [
    "relative min-h-[48px] w-full gap-2 rounded-button border border-border bg-surface px-4",
    !hasHeight && "h-12",
    hasDirection ? "flex-col" : "flex-row items-center",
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

export interface InputGroupCounterProps extends ViewProps {
  current?: number
  max?: number
  className?: string
}

export function InputGroupCounter({
  current = 0,
  max,
  className,
  testID = "input-counter",
  ...props
}: InputGroupCounterProps) {
  if (max === undefined) return null

  const status = getCharacterLimitStatus(current, max)

  const colorClass =
    status === "default"
      ? "text-text-muted"
      : status === "approaching"
        ? "text-status-pending"
        : "text-status-rejected"

  return (
    <View
      className={[
        "flex-row items-center justify-center shrink-0 select-none pr-1",
        className?.includes("h-") ? null : "h-full",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      testID={testID}
      {...props}
    >
      <Typography
        variant="caption-12"
        className={[colorClass, "font-medium tabular-nums", className]
          .filter(Boolean)
          .join(" ")}
      >
        {formatCharacterCount(current, max)}
      </Typography>
    </View>
  )
}
InputGroupCounter.__inputPrimitive = "counter" as const

export type TextInputHandle = React.ComponentRef<typeof TextInput>

// BottomSheetTextInput forwards the native TextInput, but @gorhom/bottom-sheet 5.2
// types its ref as gesture-handler's TextInput component
// (lib/typescript/components/bottomSheetTextInput/BottomSheetTextInput.d.ts).
const isTextInputHandle = (node: unknown): node is TextInputHandle =>
  typeof node === "object" && node !== null && "focus" in node && "blur" in node

export interface InputProps extends Omit<TextInputProps, "ref"> {
  ref?: React.Ref<TextInputHandle>
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  forceFocused?: boolean
  wrapperClassName?: string
  className?: string
  maxLength?: number
  showCount?: boolean
  preventOverflow?: boolean
  onMaxLengthExceeded?: (currentLength: number, maxLength: number) => void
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
  maxLength,
  preventOverflow = true,
  onMaxLengthExceeded,
  onChangeText,
  value,
  defaultValue,
  ...props
}: InputProps) {
  const isDark = useColorScheme() === "dark"
  const insideSheet = useBottomSheetInternal(true) !== null
  const isDisabled = Boolean(disabled)
  const isReadOnly = Boolean(readOnly)

  const isEditable =
    editable !== undefined ? editable : !isDisabled && !isReadOnly

  const setRefs = (node: TextInputHandle | null) => {
    if (typeof ref === "function") {
      ref(node)
    } else if (ref && "current" in ref) {
      ;(ref as React.RefObject<TextInputHandle | null>).current = node
    }
  }

  const handleChangeText = (text: string) => {
    let nextText = text
    if (maxLength !== undefined) {
      if (preventOverflow && nextText.length > maxLength) {
        nextText = clampMaxLength(nextText, maxLength)
        onMaxLengthExceeded?.(nextText.length, maxLength)
      } else if (!preventOverflow && nextText.length > maxLength) {
        onMaxLengthExceeded?.(nextText.length, maxLength)
      }
    }
    onChangeText?.(nextText)
  }

  const resolvedPlaceholderColor =
    placeholderTextColor ??
    (isDark ? colors["text-muted"].dark : colors["text-muted"].light)

  const resolvedCursorColor =
    cursorColor ?? (isDark ? colors.brand.dark : colors.brand.light)

  const resolvedSelectionColor =
    selectionColor ??
    (isDark ? colors["brand-soft"].dark : colors["brand-soft"].light)

  const isMultiline = Boolean(props.multiline)

  const inputStyles = [
    {
      flex: 1,
      height: isMultiline ? undefined : "100%",
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
      margin: 0,
      textAlignVertical: isMultiline ? ("top" as const) : ("center" as const),
      fontSize: typography["body-14"].fontSize,
      letterSpacing: typography["body-14"].letterSpacing,
      fontFamily: typography["body-14"].nativeFontFamily,
      color: isDark ? colors.text.dark : colors.text.light,
    },
    style,
  ]

  const fieldProps = {
    editable: isEditable,
    maxLength: preventOverflow ? maxLength : undefined,
    onChangeText: handleChangeText,
    value,
    defaultValue,
    placeholderTextColor: resolvedPlaceholderColor,
    cursorColor: resolvedCursorColor,
    selectionColor: resolvedSelectionColor,
    onFocus,
    onBlur,
    accessibilityLabel,
    accessibilityHint,
    accessibilityState: { disabled: isDisabled },
    testID,
    style: inputStyles,
    className,
    ...props,
  } satisfies TextInputProps

  return insideSheet ? (
    <BottomSheetTextInput
      ref={(node) => setRefs(isTextInputHandle(node) ? node : null)}
      {...fieldProps}
    />
  ) : (
    <TextInput ref={setRefs} {...fieldProps} />
  )
}
InputGroupInput.__inputPrimitive = "input" as const

export type InputGroupComponent = typeof InputGroupRoot & {
  Prefix: typeof InputGroupPrefix
  Suffix: typeof InputGroupSuffix
  Input: typeof InputGroupInput
  Counter: typeof InputGroupCounter
}

export const InputGroup: InputGroupComponent = Object.assign(InputGroupRoot, {
  Prefix: InputGroupPrefix,
  Suffix: InputGroupSuffix,
  Input: InputGroupInput,
  Counter: InputGroupCounter,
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
  showCount,
  maxLength,
  value,
  defaultValue,
  ...props
}: InputProps) {
  const currentLength = getCharacterCount(
    value !== undefined ? value : defaultValue !== undefined ? defaultValue : ""
  )
  const isMultiline = Boolean(props.multiline)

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
      maxLength={maxLength}
      value={value}
      defaultValue={defaultValue}
      {...props}
    />
  )

  const counterChild =
    showCount && maxLength !== undefined ? (
      <InputGroupCounter
        key="input-counter"
        testID="input-counter"
        current={currentLength}
        max={maxLength}
        className={isMultiline ? "h-auto justify-end self-end pt-1" : undefined}
      />
    ) : null

  const children = counterChild ? [inputChild, counterChild] : inputChild

  const resolvedWrapperClassName = [
    isMultiline && "min-h-[100px] flex-col items-stretch py-3",
    wrapperClassName,
  ]
    .filter(Boolean)
    .join(" ")

  return InputGroupRoot({
    invalid,
    disabled,
    readOnly,
    forceFocused,
    accessibilityLabel,
    accessibilityHint,
    className: resolvedWrapperClassName,
    testID: testID ?? "input-group",
    children,
  })
}
Input.__inputPrimitive = "input" as const

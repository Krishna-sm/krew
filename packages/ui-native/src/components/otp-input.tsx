import { sanitizeOtp } from "@krew/ui-shared/otp"
import * as Haptics from "expo-haptics"
import * as React from "react"
import { Animated, StyleSheet, View, type ViewProps } from "react-native"
import { useReducedMotion } from "../hooks/use-reduced-motion"
import { Button, type ButtonProps } from "./button"
import { Input, type TextInputHandle } from "./input"
import { Typography } from "./typography"

export interface InputOTPGroupContextValue {
  value: string
  focusedIndex: number
  isFocused: boolean
  invalid: boolean
  disabled: boolean
  readOnly: boolean
  type: "number" | "text"
  slotsCount: number
  focusInput: () => void
}

const InputOTPGroupContext =
  React.createContext<InputOTPGroupContextValue | null>(null)

export function useInputOTPGroup(): InputOTPGroupContextValue | null {
  return React.useContext(InputOTPGroupContext)
}

export interface InputOTPGroupHandle {
  focus: () => void
  blur: () => void
}

export interface InputOTPGroupProps extends ViewProps {
  ref?: React.Ref<InputOTPGroupHandle>
  type?: "number" | "text"
  length?: number
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onComplete?: (code: string) => void
  invalid?: boolean
  disabled?: boolean
  readOnly?: boolean
  autoFocus?: boolean
  className?: string
  testID?: string
  children?: React.ReactNode
}

export function InputOTPGroup({
  ref,
  type = "number",
  length,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  invalid = false,
  disabled = false,
  readOnly = false,
  autoFocus = false,
  className,
  style,
  testID = "input-otp-group",
  children,
  ...props
}: InputOTPGroupProps) {
  const isInvalid = Boolean(invalid)
  const isDisabled = Boolean(disabled)
  const isReadOnly = Boolean(readOnly)

  const [internalValue, setInternalValue] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const currentValue = isControlled ? value : internalValue

  const [isFocused, setIsFocused] = React.useState(false)
  const inputRef = React.useRef<TextInputHandle | null>(null)

  React.useEffect(() => {
    if (!ref) return
    const handle: InputOTPGroupHandle = {
      focus: () => {
        if (!isDisabled && !isReadOnly) {
          inputRef.current?.focus()
        }
      },
      blur: () => {
        inputRef.current?.blur()
      },
    }
    if (typeof ref === "function") {
      ref(handle)
    } else if (ref && "current" in ref) {
      ;(ref as React.RefObject<InputOTPGroupHandle | null>).current = handle
    }
  }, [ref, isDisabled, isReadOnly])

  const childCount = React.Children.count(children)
  const resolvedLength = length ?? (childCount > 0 ? childCount : 6)

  const reducedMotion = useReducedMotion()
  const shakeAnim = React.useRef(new Animated.Value(0)).current

  const prevInvalidRef = React.useRef(false)
  React.useEffect(() => {
    if (isInvalid && !prevInvalidRef.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      )

      if (!reducedMotion) {
        Animated.sequence([
          Animated.timing(shakeAnim, {
            toValue: -6,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 6,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: -4,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 4,
            duration: 40,
            useNativeDriver: true,
          }),
          Animated.timing(shakeAnim, {
            toValue: 0,
            duration: 40,
            useNativeDriver: true,
          }),
        ]).start()
      }
    }
    prevInvalidRef.current = isInvalid
  }, [isInvalid, reducedMotion, shakeAnim])

  const focusInput = React.useCallback(() => {
    if (!isDisabled && !isReadOnly) {
      inputRef.current?.focus()
    }
  }, [isDisabled, isReadOnly])

  React.useEffect(() => {
    if (autoFocus && !isDisabled && !isReadOnly) {
      const timer = setTimeout(() => {
        inputRef.current?.focus()
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [autoFocus, isDisabled, isReadOnly])

  const handleChangeText = React.useCallback(
    (text: string) => {
      const sanitized = sanitizeOtp(text, resolvedLength, type)
      if (!isControlled) {
        setInternalValue(sanitized)
      }
      onValueChange?.(sanitized)
      Haptics.selectionAsync().catch(() => {})
    },
    [resolvedLength, type, isControlled, onValueChange]
  )

  const lastCompletedRef = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (
      currentValue.length === resolvedLength &&
      currentValue !== lastCompletedRef.current
    ) {
      lastCompletedRef.current = currentValue
      onComplete?.(currentValue)
    } else if (currentValue.length < resolvedLength) {
      lastCompletedRef.current = null
    }
  }, [currentValue, resolvedLength, onComplete])

  const focusedIndex = Math.min(currentValue.length, resolvedLength - 1)

  const contextValue = React.useMemo<InputOTPGroupContextValue>(
    () => ({
      value: currentValue,
      focusedIndex,
      isFocused,
      invalid: isInvalid,
      disabled: isDisabled,
      readOnly: isReadOnly,
      type,
      slotsCount: resolvedLength,
      focusInput,
    }),
    [
      currentValue,
      focusedIndex,
      isFocused,
      isInvalid,
      isDisabled,
      isReadOnly,
      type,
      resolvedLength,
      focusInput,
    ]
  )

  const mappedChildren = React.Children.map(children, (child, idx) => {
    if (!React.isValidElement(child)) return null
    const slotProps = child.props as InputOTPSlotProps
    return React.cloneElement(child as React.ReactElement<InputOTPSlotProps>, {
      index: slotProps.index ?? idx,
    })
  })

  return (
    <InputOTPGroupContext.Provider value={contextValue}>
      <Animated.View
        style={[{ transform: [{ translateX: shakeAnim }] }, style]}
        className={["relative items-center justify-center", className]
          .filter(Boolean)
          .join(" ")}
        testID={testID}
        {...props}
      >
        <View className="flex-row items-center justify-center gap-2">
          {mappedChildren}
        </View>
        <View testID={`${testID}-hidden-wrapper`} style={styles.hiddenWrapper}>
          <Input
            ref={inputRef}
            value={currentValue}
            onChangeText={handleChangeText}
            maxLength={resolvedLength}
            keyboardType={type === "number" ? "number-pad" : "default"}
            autoCapitalize={type === "text" ? "characters" : "none"}
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            autoFocus={autoFocus}
            editable={!isDisabled && !isReadOnly}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            accessibilityLabel={`Verification code, ${resolvedLength} digits`}
            testID={`${testID}-hidden-input`}
            wrapperClassName="h-full w-full border-0 bg-transparent min-h-0"
            className="h-full w-full opacity-0 text-transparent"
          />
        </View>
      </Animated.View>
    </InputOTPGroupContext.Provider>
  )
}
InputOTPGroup.__inputPrimitive = "group" as const

export interface InputOTPSlotProps extends Omit<
  ButtonProps,
  "variant" | "size" | "loading"
> {
  index?: number
  className?: string
  testID?: string
}

export function InputOTPSlot({
  index = 0,
  className,
  style,
  testID = "input-otp-slot",
  children: _children,
  ...props
}: InputOTPSlotProps) {
  const group = useInputOTPGroup()

  const value = group?.value ?? ""
  const digit = value[index] || ""
  const isFilled = Boolean(digit)
  const isInvalid = group?.invalid ?? false
  const isDisabled = group?.disabled ?? false
  const isActive =
    Boolean(group?.isFocused) &&
    (group?.focusedIndex === index ||
      (value.length === group?.slotsCount &&
        index === (group?.slotsCount ?? 1) - 1))

  const baseClassName = [
    "h-14 w-12 min-h-0 min-w-0 p-0 px-0 py-0 items-center justify-center rounded-button border bg-surface",
    "border-border",
    isFilled && "border-brand",
    isActive && "border-[1.5px] border-brand",
    isInvalid && "border-status-rejected bg-status-rejected-bg",
    isDisabled && "opacity-50",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <Button
      variant="secondary"
      onPress={group?.focusInput}
      disabled={isDisabled}
      className={baseClassName}
      style={[
        styles.slotButton,
        typeof style === "function" ? undefined : style,
      ]}
      testID={testID}
      {...props}
    >
      {digit ? (
        <Typography
          variant="heading-20"
          color={isInvalid ? "status-rejected" : "text"}
          style={styles.digitText}
        >
          {digit}
        </Typography>
      ) : isActive ? (
        <View className="h-6 w-[2px] rounded-full bg-brand" />
      ) : null}
    </Button>
  )
}

const styles = StyleSheet.create({
  hiddenWrapper: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.01,
  },
  slotButton: {
    padding: 0,
    paddingHorizontal: 0,
    paddingVertical: 0,
    paddingLeft: 0,
    paddingRight: 0,
    paddingTop: 0,
    paddingBottom: 0,
    width: 48,
    height: 56,
    minHeight: 0,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  digitText: {
    textAlign: "center",
    textAlignVertical: "center",
    includeFontPadding: false,
    letterSpacing: 0,
    width: "100%",
  },
})

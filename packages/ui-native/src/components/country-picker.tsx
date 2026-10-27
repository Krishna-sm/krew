import {
  COUNTRIES,
  COUNTRY_LIST,
  type CountryConfig,
  getCountry,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import * as React from "react"
import { type GestureResponderEvent, View, type ViewProps } from "react-native"
import { BottomSheet } from "./bottom-sheet"
import { Button, type ButtonProps } from "./button"
import { Typography } from "./typography"

export interface CountryPickerContextValue {
  value: SupportedCountryCode
  selectedCountry: CountryConfig | undefined
  open: boolean
  setOpen: (open: boolean) => void
  countries: CountryConfig[]
  selectCountry: (code: SupportedCountryCode) => void
  disabled: boolean
  onSearch?: (search: string) => void
}

const CountryPickerContext =
  React.createContext<CountryPickerContextValue | null>(null)

export function useCountryPicker(): CountryPickerContextValue {
  const context = React.useContext(CountryPickerContext)
  if (!context) {
    throw new Error(
      "useCountryPicker must be used within a <CountryPicker> provider."
    )
  }
  return context
}

export interface CountryPickerProps {
  value?: SupportedCountryCode
  defaultValue?: SupportedCountryCode
  onValueChange?: (value: SupportedCountryCode) => void
  disabled?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  preferredCountries?: SupportedCountryCode[]
  onSearch?: (search: string) => void
  children?: React.ReactNode
}

export function CountryPickerRoot({
  value,
  defaultValue = "IN",
  onValueChange,
  disabled = false,
  open,
  defaultOpen = false,
  onOpenChange,
  preferredCountries = ["IN"],
  onSearch,
  children,
}: CountryPickerProps) {
  const [uncontrolledValue, setUncontrolledValue] =
    React.useState<SupportedCountryCode>(defaultValue)
  const currentValue = value !== undefined ? value : uncontrolledValue
  const selectedCountry = getCountry(currentValue)

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isOpen = open !== undefined ? open : uncontrolledOpen

  const setOpen = React.useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) setUncontrolledOpen(nextOpen)
      onOpenChange?.(nextOpen)
    },
    [open, onOpenChange]
  )

  const selectCountry = React.useCallback(
    (code: SupportedCountryCode) => {
      if (disabled) return
      if (value === undefined) setUncontrolledValue(code)
      onValueChange?.(code)
      setOpen(false)
    },
    [disabled, value, onValueChange, setOpen]
  )

  const countries = React.useMemo(() => {
    const preferredSet = new Set(preferredCountries)
    const preferred = preferredCountries
      .map((c) => COUNTRIES[c])
      .filter((c): c is CountryConfig => Boolean(c))
    const others = COUNTRY_LIST.filter(
      (c: CountryConfig) => !preferredSet.has(c.code)
    ).sort((a: CountryConfig, b: CountryConfig) => a.name.localeCompare(b.name))
    return [...preferred, ...others]
  }, [preferredCountries])

  const contextValue = React.useMemo<CountryPickerContextValue>(
    () => ({
      value: currentValue,
      selectedCountry,
      open: isOpen,
      setOpen,
      countries,
      selectCountry,
      disabled,
      onSearch,
    }),
    [
      currentValue,
      selectedCountry,
      isOpen,
      setOpen,
      countries,
      selectCountry,
      disabled,
      onSearch,
    ]
  )

  return (
    <CountryPickerContext.Provider value={contextValue}>
      {children}
    </CountryPickerContext.Provider>
  )
}

export interface CountryPickerTriggerProps extends Omit<
  ButtonProps,
  "children"
> {
  children?:
    React.ReactNode | ((context: CountryPickerContextValue) => React.ReactNode)
}

export function CountryPickerTrigger({
  variant = "secondary",
  size = "md",
  children,
  onPress,
  disabled: propDisabled,
  accessibilityLabel,
  testID = "country-picker-trigger",
  className,
  ...props
}: CountryPickerTriggerProps) {
  const context = useCountryPicker()
  const { disabled, setOpen, selectedCountry } = context
  const isDisabled = Boolean(propDisabled || disabled)

  const handlePress = (e: GestureResponderEvent) => {
    if (isDisabled) return
    onPress?.(e)
    setOpen(true)
  }

  const defaultLabel = selectedCountry
    ? `Country, ${selectedCountry.name}, double tap to change`
    : "Country, double tap to change"

  return (
    <Button
      variant={variant}
      size={size}
      disabled={isDisabled}
      onPress={handlePress}
      accessibilityLabel={accessibilityLabel ?? defaultLabel}
      testID={testID}
      className={className}
      {...props}
    >
      {typeof children === "function" ? children(context) : children}
    </Button>
  )
}

export interface CountryPickerContentProps {
  title?: string
  snapPoints?: (string | number)[]
  dismissible?: boolean
  children?: React.ReactNode
  testID?: string
}

export function CountryPickerContent({
  title = "Select country",
  snapPoints = ["60%", "90%"],
  dismissible = true,
  children,
  testID = "country-picker-content",
}: CountryPickerContentProps) {
  const { open, setOpen } = useCountryPicker()

  return (
    <BottomSheet
      open={open}
      onOpenChange={setOpen}
      snapPoints={snapPoints}
      dismissible={dismissible}
    >
      <BottomSheet.Backdrop />
      <BottomSheet.Handle />
      <BottomSheet.Header>
        <BottomSheet.Title>{title}</BottomSheet.Title>
        <BottomSheet.CloseButton />
      </BottomSheet.Header>
      <BottomSheet.Body>
        <View testID={testID} className="flex-1">
          {children}
        </View>
      </BottomSheet.Body>
    </BottomSheet>
  )
}

export interface CountryPickerListProps extends ViewProps {
  className?: string
  testID?: string
}

export function CountryPickerList({
  className,
  testID = "country-picker-list",
  ...props
}: CountryPickerListProps) {
  const { countries, value, selectCountry, disabled } = useCountryPicker()

  const containerClassName = ["w-full py-1", className]
    .filter(Boolean)
    .join(" ")

  return (
    <View testID={testID} className={containerClassName} {...props}>
      {countries.map((country) => {
        const isSelected = country.code === value

        return (
          <Button
            key={country.code}
            variant="ghost"
            size="md"
            testID={`country-item-${country.code}`}
            accessibilityLabel={country.name}
            disabled={disabled}
            onPress={() => selectCountry(country.code)}
            className="min-h-[48px] h-12 w-full flex-row items-center justify-between rounded-lg px-4 active:bg-surface/50"
          >
            <View className="flex-1 flex-row items-center gap-3">
              <Typography
                variant="body-14"
                aria-hidden={true}
                importantForAccessibility="no"
              >
                {country.flag}
              </Typography>
              <Typography
                variant="body-14"
                color="text"
                numberOfLines={1}
                className="flex-1 text-left"
              >
                {country.name}
              </Typography>
            </View>
            <View
              testID={`country-radio-${country.code}`}
              className={`h-5 w-5 rounded-full items-center justify-center border ${
                isSelected
                  ? "border-transparent bg-brand-strong"
                  : "border-border bg-surface"
              }`}
            >
              {isSelected ? (
                <View
                  testID="country-radio-bullet"
                  className="h-2 w-2 rounded-full bg-surface dark:bg-bg"
                />
              ) : null}
            </View>
          </Button>
        )
      })}
    </View>
  )
}

export type CountryPickerComponent = typeof CountryPickerRoot & {
  Trigger: typeof CountryPickerTrigger
  Content: typeof CountryPickerContent
  List: typeof CountryPickerList
}

export const CountryPicker: CountryPickerComponent = Object.assign(
  CountryPickerRoot,
  {
    Trigger: CountryPickerTrigger,
    Content: CountryPickerContent,
    List: CountryPickerList,
  }
)

import type {
  CountryConfig,
  SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import * as React from "react"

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

export const CountryPickerContext =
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

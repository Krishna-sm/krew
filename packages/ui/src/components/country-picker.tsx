import {
  COUNTRIES,
  COUNTRY_LIST,
  getCountry,
  type CountryConfig,
  type SupportedCountryCode,
} from "@krew/infra/phoneNumber"
import * as React from "react"
import { Select, SelectOption } from "./select"
import { Typography } from "./typography"

export type { CountryConfig, SupportedCountryCode }

export interface CountryPickerProps {
  value?: SupportedCountryCode | null
  defaultValue?: SupportedCountryCode | null
  onValueChange?: (code: SupportedCountryCode) => void
  placeholder?: string
  preferredCountries?: readonly SupportedCountryCode[]
  allowedCountries?: readonly SupportedCountryCode[]
  disabled?: boolean
  invalid?: boolean
  required?: boolean
  id?: string
  name?: string
  formatTrigger?: "full" | "dial" | "name"
  renderTrigger?: (country: CountryConfig) => React.ReactNode
  className?: string
  triggerClassName?: string
  popupClassName?: string
  "aria-label"?: string
  "aria-describedby"?: string
}

export function CountryPicker({
  value,
  defaultValue = "IN",
  onValueChange,
  placeholder = "Select country",
  preferredCountries = ["IN"],
  allowedCountries,
  disabled,
  invalid,
  required,
  id,
  name,
  formatTrigger = "full",
  renderTrigger,
  className,
  triggerClassName,
  popupClassName,
  "aria-label": ariaLabel = "Select country",
  "aria-describedby": ariaDescribedBy,
}: CountryPickerProps) {
  const orderedCountries = React.useMemo(() => {
    const allowedSet = allowedCountries ? new Set(allowedCountries) : null
    const baseList = allowedSet
      ? COUNTRY_LIST.filter((c) => allowedSet.has(c.code))
      : COUNTRY_LIST

    const preferredSet = new Set(preferredCountries)
    const pinned: CountryConfig[] = []
    const others: CountryConfig[] = []

    for (const code of preferredCountries) {
      const country = COUNTRIES[code]
      if (country && (!allowedSet || allowedSet.has(code))) {
        pinned.push(country)
      }
    }

    for (const c of baseList) {
      if (!preferredSet.has(c.code)) {
        others.push(c)
      }
    }

    others.sort((a, b) => a.name.localeCompare(b.name))
    return [...pinned, ...others]
  }, [allowedCountries, preferredCountries])

  const renderTriggerValue = React.useCallback(
    (code: string | null) => {
      if (!code) return null
      const country = getCountry(code)
      if (!country) return code

      if (renderTrigger) {
        return renderTrigger(country)
      }

      if (formatTrigger === "dial") {
        return (
          <Typography
            as="span"
            variant="body-14"
            className="flex items-center gap-2 truncate"
          >
            <Typography as="span" variant="subhead-16" aria-hidden="true">
              {country.flag}
            </Typography>
            <Typography as="span" variant="body-14-medium" color="text">
              {country.dial}
            </Typography>
          </Typography>
        )
      }

      if (formatTrigger === "name") {
        return (
          <Typography
            as="span"
            variant="body-14"
            className="flex items-center gap-2 truncate"
          >
            <Typography as="span" variant="subhead-16" aria-hidden="true">
              {country.flag}
            </Typography>
            <Typography
              as="span"
              variant="body-14-medium"
              color="text"
              className="truncate"
            >
              {country.name}
            </Typography>
          </Typography>
        )
      }

      // Default "full": [Flag] [Name] [Dial]
      return (
        <Typography
          as="span"
          variant="body-14"
          className="flex items-center gap-2 truncate"
        >
          <Typography as="span" variant="subhead-16" aria-hidden="true">
            {country.flag}
          </Typography>
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="truncate"
          >
            {country.name}
          </Typography>
          <Typography as="span" variant="caption-12" color="text-muted">
            {country.dial}
          </Typography>
        </Typography>
      )
    },
    [formatTrigger, renderTrigger]
  )

  const handleValueChange = React.useCallback(
    (nextCode: string) => {
      onValueChange?.(nextCode as SupportedCountryCode)
    },
    [onValueChange]
  )

  return (
    <Select
      value={value}
      defaultValue={defaultValue}
      onValueChange={handleValueChange}
      placeholder={placeholder}
      disabled={disabled}
      invalid={invalid}
      required={required}
      id={id}
      name={name}
      className={className}
      triggerClassName={triggerClassName}
      popupClassName={popupClassName}
      renderValue={renderTriggerValue}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
    >
      {orderedCountries.map((country) => (
        <SelectOption
          key={country.code}
          value={country.code}
          label={`${country.name} (${country.dial})`}
        >
          <Typography
            as="span"
            variant="subhead-16"
            className="mr-2.5 shrink-0"
            aria-hidden="true"
          >
            {country.flag}
          </Typography>
          <Typography
            as="span"
            variant="body-14-medium"
            color="text"
            className="flex-1 truncate"
          >
            {country.name}
          </Typography>
          <Typography
            as="span"
            variant="caption-12"
            color="text-muted"
            className="ml-2 shrink-0"
          >
            {country.dial}
          </Typography>
        </SelectOption>
      ))}
    </Select>
  )
}

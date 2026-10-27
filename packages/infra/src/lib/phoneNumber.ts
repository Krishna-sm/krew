export type SupportedCountryCode =
  | "IN" // India
  | "US" // United States
  | "GB" // United Kingdom
  | "CA" // Canada
  | "AU" // Australia
  | "DE" // Germany
  | "FR" // France
  | "SG" // Singapore
  | "AE" // United Arab Emirates

export interface CountryConfig {
  code: SupportedCountryCode
  name: string
  dial: string
  flag: string
  length: number | number[]
  placeholder: string
  valid: (val: string) => boolean
}

export const COUNTRIES: Record<SupportedCountryCode, CountryConfig> = {
  IN: {
    code: "IN",
    name: "India",
    dial: "+91",
    flag: "🇮🇳",
    length: 10,
    placeholder: "98765 43210",
    valid: (val: string) => /^[6-9]\d{9}$/.test(val.replace(/\D/g, "")),
  },
  US: {
    code: "US",
    name: "United States",
    dial: "+1",
    flag: "🇺🇸",
    length: 10,
    placeholder: "415 555 2671",
    valid: (val: string) =>
      /^[2-9]\d{2}[2-9]\d{6}$/.test(val.replace(/\D/g, "")),
  },
  GB: {
    code: "GB",
    name: "United Kingdom",
    dial: "+44",
    flag: "🇬🇧",
    length: 10,
    placeholder: "7911 123456",
    valid: (val: string) => /^7\d{9}$/.test(val.replace(/\D/g, "")),
  },
  CA: {
    code: "CA",
    name: "Canada",
    dial: "+1",
    flag: "🇨🇦",
    length: 10,
    placeholder: "416 555 0192",
    valid: (val: string) =>
      /^[2-9]\d{2}[2-9]\d{6}$/.test(val.replace(/\D/g, "")),
  },
  AU: {
    code: "AU",
    name: "Australia",
    dial: "+61",
    flag: "🇦🇺",
    length: 9,
    placeholder: "412 345 678",
    valid: (val: string) => /^4\d{8}$/.test(val.replace(/\D/g, "")),
  },
  DE: {
    code: "DE",
    name: "Germany",
    dial: "+49",
    flag: "🇩🇪",
    length: [10, 11],
    placeholder: "151 23456789",
    valid: (val: string) => /^1[5-7]\d{8,9}$/.test(val.replace(/\D/g, "")),
  },
  FR: {
    code: "FR",
    name: "France",
    dial: "+33",
    flag: "🇫🇷",
    length: 9,
    placeholder: "612 345 678",
    valid: (val: string) => /^[67]\d{8}$/.test(val.replace(/\D/g, "")),
  },
  SG: {
    code: "SG",
    name: "Singapore",
    dial: "+65",
    flag: "🇸🇬",
    length: 8,
    placeholder: "8123 4567",
    valid: (val: string) => /^[89]\d{7}$/.test(val.replace(/\D/g, "")),
  },
  AE: {
    code: "AE",
    name: "United Arab Emirates",
    dial: "+971",
    flag: "🇦🇪",
    length: 9,
    placeholder: "50 123 4567",
    valid: (val: string) => /^5\d{8}$/.test(val.replace(/\D/g, "")),
  },
}

export const COUNTRY_LIST: CountryConfig[] = Object.values(COUNTRIES)

export const getCountry = (code: string): CountryConfig | undefined =>
  COUNTRIES[code.toUpperCase() as SupportedCountryCode]

export const getCountryByDial = (dial: string): CountryConfig | undefined =>
  COUNTRY_LIST.find((c) => c.dial === dial)

/**
 * Validates a national phone number according to its nation's specific validator function.
 */
export const isValidPhoneNumberForCountry = (
  nationalNumber: string,
  countryCode: SupportedCountryCode
): boolean => {
  const config = COUNTRIES[countryCode]
  if (!config) return false
  return config.valid(nationalNumber)
}

/**
 * Normalizes a national number and country code to standardized E.164 (+<dial><digits>).
 */
export const normalizeToE164 = (
  nationalNumber: string,
  countryCode: SupportedCountryCode
): string => {
  const config = COUNTRIES[countryCode]
  const cleanDigits = nationalNumber.replace(/\D/g, "")
  return `${config.dial}${cleanDigits}`
}

/**
 * Validates an E.164 formatted string against known nation validator functions.
 */
export const isValidE164 = (e164: string): boolean => {
  if (!e164.startsWith("+")) return false
  for (const country of COUNTRY_LIST) {
    if (e164.startsWith(country.dial)) {
      const national = e164.slice(country.dial.length)
      if (country.valid(national)) return true
    }
  }
  return false
}

/**
 * Validates a 6-digit numeric OTP code.
 */
export const isValidOtpCode = (code: string): boolean =>
  /^\d{6}$/.test(code.trim())

/**
 * Masks a phone number for secure logging (e.g. +91******3210, +1******2671).
 */
export const maskPhoneNumber = (phone: string): string => {
  const clean = phone.trim()
  if (clean.length < 8) return "***"
  let prefix = ""
  if (clean.startsWith("+")) {
    for (const country of COUNTRY_LIST) {
      if (clean.startsWith(country.dial)) {
        prefix = country.dial
        break
      }
    }
    if (!prefix) {
      prefix = clean.slice(0, 3)
    }
  } else {
    prefix = clean.slice(0, 2)
  }
  const suffix = clean.slice(-4)
  return `${prefix}******${suffix}`
}

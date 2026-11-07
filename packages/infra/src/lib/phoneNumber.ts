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

export const SUPPORTED_COUNTRY_CODES = [
  "IN",
  "US",
  "GB",
  "CA",
  "AU",
  "DE",
  "FR",
  "SG",
  "AE",
] as const satisfies readonly SupportedCountryCode[]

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

export const getCountryByPhone = (
  phone?: string | null
): CountryConfig | undefined => {
  if (!phone) return undefined
  const clean = phone.trim()
  if (!clean.startsWith("+")) return undefined
  const sorted = [...COUNTRY_LIST].sort((a, b) => b.dial.length - a.dial.length)
  return sorted.find((c) => clean.startsWith(c.dial))
}

/**
 * Parses a phone number string (typically E.164) into its country code and national digits.
 */
export const parsePhone = (
  phone?: string | null
): { country: SupportedCountryCode; national: string } => {
  if (!phone) return { country: "IN", national: "" }
  const trimmed = phone.trim()
  if (trimmed.startsWith("+")) {
    const matched = getCountryByPhone(trimmed)
    if (matched) {
      return {
        country: matched.code,
        national: toNationalNumber(trimmed, matched.code),
      }
    }
  }
  return { country: "IN", national: trimmed }
}

/**
 * Validates a national phone number according to its nation's specific validator function.
 */
export const isValidPhoneNumberForCountry = (
  nationalNumber: string,
  countryCode: SupportedCountryCode
): boolean => {
  return COUNTRIES[countryCode].valid(
    toNationalNumber(nationalNumber, countryCode)
  )
}

/**
 * Normalizes a national number and country code to standardized E.164 (+<dial><digits>).
 */
export const normalizeToE164 = (
  nationalNumber: string,
  countryCode: SupportedCountryCode
): string => {
  return `${COUNTRIES[countryCode].dial}${toNationalNumber(nationalNumber, countryCode)}`
}

/**
 * Reduces typed or pasted input to the national digits: drops formatting, a
 * leading `+<dial>` or `00<dial>`, and a trunk `0` the national length can't hold.
 */
export const toNationalNumber = (
  input: string,
  countryCode: SupportedCountryCode
): string => {
  const { dial, length } = COUNTRIES[countryCode]
  const dialDigits = dial.slice(1)
  const maxLength = Math.max(...[length].flat())
  const trimmed = input.trim()
  const international = trimmed.startsWith("+") || trimmed.startsWith("00")

  let digits = trimmed.replace(/\D/g, "")
  if (trimmed.startsWith("00")) digits = digits.slice(2)
  if (
    (international || digits.length > maxLength) &&
    digits.startsWith(dialDigits)
  ) {
    digits = digits.slice(dialDigits.length)
  }
  if (digits.length > maxLength && digits.startsWith("0")) {
    digits = digits.slice(1)
  }
  return digits
}

/**
 * Formats input for display as `+<dial> <national>`, grouped like the country's placeholder.
 */
export const formatPhoneNumber = (
  input: string,
  countryCode: SupportedCountryCode
): string => {
  const { dial, placeholder } = COUNTRIES[countryCode]
  const national = toNationalNumber(input, countryCode)
  const groups = placeholder.split(" ").map((group) => group.length)
  if (groups.reduce((sum, size) => sum + size, 0) !== national.length) {
    return `${dial} ${national}`
  }
  let start = 0
  const parts = groups.map((size) => {
    const part = national.slice(start, start + size)
    start += size
    return part
  })
  return `${dial} ${parts.join(" ")}`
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

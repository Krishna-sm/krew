import { describe, expect, it } from "vitest"

import {
  COUNTRIES,
  COUNTRY_LIST,
  formatPhoneNumber,
  getCountry,
  getCountryByDial,
  getCountryByPhone,
  isValidE164,
  isValidOtpCode,
  isValidPhoneNumberForCountry,
  maskPhoneNumber,
  normalizeToE164,
  parsePhone,
  toNationalNumber,
  type SupportedCountryCode,
} from "./phoneNumber"

describe("phoneNumber foundation", () => {
  it("defines the 9 supported countries", () => {
    const expectedCodes: SupportedCountryCode[] = [
      "IN",
      "US",
      "GB",
      "CA",
      "AU",
      "DE",
      "FR",
      "SG",
      "AE",
    ]
    expect(Object.keys(COUNTRIES)).toEqual(expectedCodes)
    expect(COUNTRY_LIST).toHaveLength(9)
  })

  it("retrieves country by code case-insensitively", () => {
    expect(getCountry("in")?.name).toBe("India")
    expect(getCountry("IN")?.dial).toBe("+91")
    expect(getCountry("us")?.dial).toBe("+1")
    expect(getCountry("ZZ")).toBeUndefined()
  })

  it("retrieves country by dial code", () => {
    expect(getCountryByDial("+91")?.code).toBe("IN")
    expect(getCountryByDial("+44")?.code).toBe("GB")
    expect(getCountryByDial("+999")).toBeUndefined()
  })

  it("retrieves country by phone number", () => {
    expect(getCountryByPhone("+918989455555")?.code).toBe("IN")
    expect(getCountryByPhone("+918989455555")?.flag).toBe("🇮🇳")
    expect(getCountryByPhone("+14155552671")?.code).toBe("US")
    expect(getCountryByPhone("+447911123456")?.code).toBe("GB")
    expect(getCountryByPhone("+971501234567")?.code).toBe("AE")
    expect(getCountryByPhone("invalid")).toBeUndefined()
    expect(getCountryByPhone(null)).toBeUndefined()
  })

  it("parses phone numbers into country and national digits", () => {
    expect(parsePhone("+919876543210")).toEqual({
      country: "IN",
      national: "9876543210",
    })
    expect(parsePhone("+14155552671")).toEqual({
      country: "US",
      national: "4155552671",
    })
    expect(parsePhone("+971501234567")).toEqual({
      country: "AE",
      national: "501234567",
    })
    expect(parsePhone(null)).toEqual({
      country: "IN",
      national: "",
    })
    expect(parsePhone("")).toEqual({
      country: "IN",
      national: "",
    })
    expect(parsePhone("9876543210")).toEqual({
      country: "IN",
      national: "9876543210",
    })
  })

  it("validates national phone numbers for each country", () => {
    // IN: 10 digits starting with 6-9
    expect(isValidPhoneNumberForCountry("9876543210", "IN")).toBe(true)
    expect(isValidPhoneNumberForCountry("98765 43210", "IN")).toBe(true)
    expect(isValidPhoneNumberForCountry("5876543210", "IN")).toBe(false)
    expect(isValidPhoneNumberForCountry("12345", "IN")).toBe(false)

    // US: 10 digits, area code starts with 2-9
    expect(isValidPhoneNumberForCountry("4155552671", "US")).toBe(true)
    expect(isValidPhoneNumberForCountry("1155552671", "US")).toBe(false)

    // GB: 10 digits starting with 7
    expect(isValidPhoneNumberForCountry("7911123456", "GB")).toBe(true)
    expect(isValidPhoneNumberForCountry("8911123456", "GB")).toBe(false)

    // CA: 10 digits
    expect(isValidPhoneNumberForCountry("4165550192", "CA")).toBe(true)

    // AU: 9 digits starting with 4
    expect(isValidPhoneNumberForCountry("412345678", "AU")).toBe(true)
    expect(isValidPhoneNumberForCountry("512345678", "AU")).toBe(false)

    // DE: 10 or 11 digits starting with 15-17
    expect(isValidPhoneNumberForCountry("15123456789", "DE")).toBe(true)
    expect(isValidPhoneNumberForCountry("1712345678", "DE")).toBe(true)

    // FR: 9 digits starting with 6 or 7
    expect(isValidPhoneNumberForCountry("612345678", "FR")).toBe(true)
    expect(isValidPhoneNumberForCountry("712345678", "FR")).toBe(true)

    // SG: 8 digits starting with 8 or 9
    expect(isValidPhoneNumberForCountry("81234567", "SG")).toBe(true)
    expect(isValidPhoneNumberForCountry("91234567", "SG")).toBe(true)

    // AE: 9 digits starting with 5
    expect(isValidPhoneNumberForCountry("501234567", "AE")).toBe(true)
    expect(isValidPhoneNumberForCountry("601234567", "AE")).toBe(false)
  })

  it("normalizes national phone numbers to E.164", () => {
    expect(normalizeToE164("98765 43210", "IN")).toBe("+919876543210")
    expect(normalizeToE164("(415) 555-2671", "US")).toBe("+14155552671")
  })

  it("reduces pasted international and trunk-prefixed input to national digits", () => {
    expect(toNationalNumber("+91 98765 43210", "IN")).toBe("9876543210")
    expect(toNationalNumber("0091 98765 43210", "IN")).toBe("9876543210")
    expect(toNationalNumber("919876543210", "IN")).toBe("9876543210")
    expect(toNationalNumber("098765 43210", "IN")).toBe("9876543210")
    expect(toNationalNumber("+44 07911 123456", "GB")).toBe("7911123456")
    expect(toNationalNumber("+1 (415) 555-2671", "US")).toBe("4155552671")
    expect(toNationalNumber("9198765432", "IN")).toBe("9198765432")
    expect(toNationalNumber("+1 415 555 2671", "IN")).toBe("14155552671")
  })

  it("validates and normalizes pasted international input", () => {
    expect(isValidPhoneNumberForCountry("+91 98765 43210", "IN")).toBe(true)
    expect(normalizeToE164("+91 98765 43210", "IN")).toBe("+919876543210")
    expect(isValidPhoneNumberForCountry("+1 415 555 2671", "IN")).toBe(false)
  })

  it("formats a number for display in the country's grouping", () => {
    expect(formatPhoneNumber("9876543210", "IN")).toBe("+91 98765 43210")
    expect(formatPhoneNumber("+1 (415) 555-2671", "US")).toBe("+1 415 555 2671")
    expect(formatPhoneNumber("15123456789", "DE")).toBe("+49 151 23456789")
    expect(formatPhoneNumber("1512345678", "DE")).toBe("+49 1512345678")
  })

  it("validates E.164 international numbers", () => {
    expect(isValidE164("+919876543210")).toBe(true)
    expect(isValidE164("+14155552671")).toBe(true)
    expect(isValidE164("+447911123456")).toBe(true)
    expect(isValidE164("9876543210")).toBe(false)
    expect(isValidE164("+99912345678")).toBe(false)
  })

  it("validates 6-digit OTP codes", () => {
    expect(isValidOtpCode("123456")).toBe(true)
    expect(isValidOtpCode("  654321  ")).toBe(true)
    expect(isValidOtpCode("12345")).toBe(false)
    expect(isValidOtpCode("1234567")).toBe(false)
    expect(isValidOtpCode("12345a")).toBe(false)
  })

  it("masks phone numbers securely", () => {
    expect(maskPhoneNumber("+919876543210")).toBe("+91******3210")
    expect(maskPhoneNumber("+14155552671")).toBe("+1******2671")
    expect(maskPhoneNumber("12345")).toBe("***")
  })
})

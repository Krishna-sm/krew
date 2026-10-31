export const locales = ["en", "hi"] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = locales[0]

export function isSupportedLocale(value: unknown): value is Locale {
  return typeof value === "string" && locales.includes(value as Locale)
}

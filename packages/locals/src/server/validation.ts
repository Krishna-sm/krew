import {
  defaultLocale,
  isSupportedLocale,
  type Locale,
} from "../shared/locales"
import { isSupportedNamespace, type Namespace } from "../shared/namespaces"
import { resolvePath } from "../shared/resolver"
import type { InterpolationParams } from "../shared/types"

export interface KeyValidationResult {
  valid: boolean
  namespace?: Namespace
  error?: string
}

export function validateKey(
  key: string,
  resources: Record<string, Record<string, unknown>>
): KeyValidationResult {
  const parts = key.split(".")
  const ns = parts[0]

  if (!isSupportedNamespace(ns)) {
    return { valid: false, error: `Invalid namespace "${ns}" in key "${key}"` }
  }

  const nsData = resources[ns]
  if (!nsData) {
    return {
      valid: false,
      namespace: ns,
      error: `Namespace "${ns}" is not loaded`,
    }
  }

  const value = resolvePath(nsData, parts.slice(1))
  if (typeof value !== "string") {
    return {
      valid: false,
      namespace: ns,
      error: `Key "${key}" not found in resources`,
    }
  }

  return { valid: true, namespace: ns }
}

export function validateInterpolationParams(
  template: string,
  params?: InterpolationParams
): { valid: boolean; missingParams: string[] } {
  const matches = template.match(/\{{1,2}(\w+)\}{1,2}/g) || []
  const required = matches.map((m) => m.replace(/[{}]/g, ""))
  const missing = required.filter(
    (param) => !params || !Object.prototype.hasOwnProperty.call(params, param)
  )

  return {
    valid: missing.length === 0,
    missingParams: missing,
  }
}

export function resolveRequestLocale(
  customHeaderValue?: string,
  acceptLanguageHeader?: string
): Locale {
  if (isSupportedLocale(customHeaderValue)) {
    return customHeaderValue
  }
  if (!acceptLanguageHeader) return defaultLocale

  const parts = acceptLanguageHeader
    .split(",")
    .map((s) => s.split(";")[0]?.trim().toLowerCase())
  for (const part of parts) {
    const langCode = part?.split("-")[0]
    if (isSupportedLocale(langCode)) {
      return langCode
    }
  }

  return defaultLocale
}

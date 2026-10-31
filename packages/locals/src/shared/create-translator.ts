import type { Locale } from "./locales"
import type { Namespace } from "./namespaces"
import { interpolate, resolvePath } from "./resolver"
import type { InterpolationParams, TranslateFn, TranslationKey } from "./types"

export interface TranslatorContext {
  locale: Locale
  resources: Record<string, Record<string, unknown>>
  fallbackResources?: Record<string, Record<string, unknown>>
}

export interface TranslatorInstance {
  t: TranslateFn
  locale: Locale
  hasKey: (key: string) => boolean
}

export function createSyncTranslator(
  ctx: TranslatorContext
): TranslatorInstance {
  const { locale, resources, fallbackResources } = ctx

  const t: TranslateFn = (
    key: TranslationKey,
    params?: InterpolationParams
  ): string => {
    const parts = key.split(".")
    const ns = parts[0] as Namespace
    const subPath = parts.slice(1)

    const nsResources = resources[ns]
    if (!nsResources) {
      throw new Error(
        `[locals] Namespace "${ns}" is not loaded for locale "${locale}". Preload it at the route/layout level before calling t("${key}").`
      )
    }

    const value = resolvePath(nsResources, subPath)
    if (typeof value === "string") {
      return interpolate(value, params)
    }

    if (fallbackResources?.[ns]) {
      const fallbackValue = resolvePath(fallbackResources[ns]!, subPath)
      if (typeof fallbackValue === "string") {
        return interpolate(fallbackValue, params)
      }
    }

    throw new Error(
      `[locals] Missing translation key "${key}" for locale "${locale}".`
    )
  }

  const hasKey = (key: string): boolean => {
    const parts = key.split(".")
    const ns = parts[0] as Namespace
    const subPath = parts.slice(1)
    const nsResources = resources[ns]
    if (!nsResources) return false
    return typeof resolvePath(nsResources, subPath) === "string"
  }

  return { t, locale, hasKey }
}

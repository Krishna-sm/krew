import {
  createSyncTranslator,
  type TranslatorInstance,
} from "../shared/create-translator"
import { preloadNamespaces } from "../shared/loader"
import { defaultLocale, type Locale } from "../shared/locales"
import type { Namespace } from "../shared/namespaces"

export interface CreateTranslatorOptions {
  locale: Locale
  namespaces: readonly Namespace[]
  includeFallback?: boolean
}

export async function createTranslator(
  options: CreateTranslatorOptions
): Promise<TranslatorInstance> {
  const { locale, namespaces, includeFallback = true } = options

  const resources = await preloadNamespaces(locale, namespaces)

  let fallbackResources: Record<string, Record<string, unknown>> | undefined
  if (includeFallback && locale !== defaultLocale) {
    fallbackResources = await preloadNamespaces(defaultLocale, namespaces)
  }

  return createSyncTranslator({
    locale,
    resources,
    fallbackResources,
  })
}

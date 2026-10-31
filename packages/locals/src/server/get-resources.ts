import { preloadNamespaces } from "../shared/loader"
import { defaultLocale, type Locale } from "../shared/locales"
import type { Namespace } from "../shared/namespaces"

export interface GetResourcesOptions {
  locale: Locale
  namespaces: readonly Namespace[]
}

export interface InitialResourcesPayload {
  locale: Locale
  resources: Record<string, Record<string, unknown>>
  fallbackResources?: Record<string, Record<string, unknown>>
}

export async function getResources(
  options: GetResourcesOptions
): Promise<InitialResourcesPayload> {
  const { locale, namespaces } = options
  const resources = await preloadNamespaces(locale, namespaces)

  let fallbackResources: Record<string, Record<string, unknown>> | undefined
  if (locale !== defaultLocale) {
    fallbackResources = await preloadNamespaces(defaultLocale, namespaces)
  }

  return { locale, resources, fallbackResources }
}

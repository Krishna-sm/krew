import { globalResourceCache } from "./cache"
import { loaders } from "./loaders"
import type { Locale } from "./locales"
import type { Namespace } from "./namespaces"

export function loadNamespace(
  locale: Locale,
  ns: Namespace
): Promise<Record<string, unknown>> {
  const cached = globalResourceCache.get(locale, ns)
  if (cached) return Promise.resolve(cached)

  const inFlight = globalResourceCache.getInFlight(locale, ns)
  if (inFlight) return inFlight

  const loader = loaders[locale]?.[ns]
  if (!loader) {
    return Promise.reject(
      new Error(`[locals] Loader not found for "${locale}:${ns}"`)
    )
  }

  const promise = loader().then((mod) => {
    const data =
      mod && typeof mod === "object" && "default" in mod
        ? (mod.default as Record<string, unknown>)
        : (mod as Record<string, unknown>)
    globalResourceCache.set(locale, ns, data)
    return data
  })

  globalResourceCache.setInFlight(locale, ns, promise)
  return promise
}

export async function preloadNamespaces(
  locale: Locale,
  namespaces: readonly Namespace[]
): Promise<Record<string, Record<string, unknown>>> {
  const results = await Promise.all(
    namespaces.map(async (ns) => {
      const data = await loadNamespace(locale, ns)
      return [ns, data] as const
    })
  )

  return Object.fromEntries(results)
}

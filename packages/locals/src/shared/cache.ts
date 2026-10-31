import type { Locale } from "./locales"
import type { Namespace } from "./namespaces"

export class ResourceCache {
  private cache = new Map<string, Record<string, unknown>>()
  private inFlight = new Map<string, Promise<Record<string, unknown>>>()

  private getKey(locale: Locale, ns: Namespace): string {
    return `${locale}:${ns}`
  }

  get(locale: Locale, ns: Namespace): Record<string, unknown> | undefined {
    return this.cache.get(this.getKey(locale, ns))
  }

  set(locale: Locale, ns: Namespace, data: Record<string, unknown>): void {
    this.cache.set(this.getKey(locale, ns), data)
  }

  has(locale: Locale, ns: Namespace): boolean {
    return this.cache.has(this.getKey(locale, ns))
  }

  getInFlight(
    locale: Locale,
    ns: Namespace
  ): Promise<Record<string, unknown>> | undefined {
    return this.inFlight.get(this.getKey(locale, ns))
  }

  setInFlight(
    locale: Locale,
    ns: Namespace,
    promise: Promise<Record<string, unknown>>
  ): void {
    const key = this.getKey(locale, ns)
    this.inFlight.set(key, promise)
    const cleanup = () => this.inFlight.delete(key)
    promise.then(cleanup, cleanup)
  }

  clear(): void {
    this.cache.clear()
    this.inFlight.clear()
  }
}

export const globalResourceCache = new ResourceCache()

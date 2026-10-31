import { locales, type Locale } from "./locales"
import authEn from "./locales/en/auth.json"
import commonEn from "./locales/en/common.json"
import authHi from "./locales/hi/auth.json"
import commonHi from "./locales/hi/common.json"
import type { Namespace } from "./namespaces"

export type NamespaceResource = Record<string, unknown>
export type ResourceLoader = () => Promise<{ default: NamespaceResource }>

export const defaultResources: Record<
  Locale,
  Record<Namespace, NamespaceResource>
> = {
  [locales[0]]: {
    common: commonEn,
    auth: authEn,
  },
  [locales[1]]: {
    common: commonHi,
    auth: authHi,
  },
} as Record<Locale, Record<Namespace, NamespaceResource>>

export const loaders: Record<Locale, Record<Namespace, ResourceLoader>> = {
  [locales[0]]: {
    common: () => import("./locales/en/common.json"),
    auth: () => import("./locales/en/auth.json"),
  },
  [locales[1]]: {
    common: () => import("./locales/hi/common.json"),
    auth: () => import("./locales/hi/auth.json"),
  },
} as Record<Locale, Record<Namespace, ResourceLoader>>

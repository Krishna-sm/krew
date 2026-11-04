import { locales, type Locale } from "./locales"
import authEn from "./locales/en/auth.json"
import commonEn from "./locales/en/common.json"
import departmentEn from "./locales/en/department.json"
import designationEn from "./locales/en/designation.json"
import punchEn from "./locales/en/punch.json"
import authHi from "./locales/hi/auth.json"
import commonHi from "./locales/hi/common.json"
import departmentHi from "./locales/hi/department.json"
import designationHi from "./locales/hi/designation.json"
import punchHi from "./locales/hi/punch.json"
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
    department: departmentEn,
    designation: designationEn,
    punch: punchEn,
  },
  [locales[1]]: {
    common: commonHi,
    auth: authHi,
    department: departmentHi,
    designation: designationHi,
    punch: punchHi,
  },
} as Record<Locale, Record<Namespace, NamespaceResource>>

export const loaders: Record<Locale, Record<Namespace, ResourceLoader>> = {
  [locales[0]]: {
    common: () => import("./locales/en/common.json"),
    auth: () => import("./locales/en/auth.json"),
    department: () => import("./locales/en/department.json"),
    designation: () => import("./locales/en/designation.json"),
    punch: () => import("./locales/en/punch.json"),
  },
  [locales[1]]: {
    common: () => import("./locales/hi/common.json"),
    auth: () => import("./locales/hi/auth.json"),
    department: () => import("./locales/hi/department.json"),
    designation: () => import("./locales/hi/designation.json"),
    punch: () => import("./locales/hi/punch.json"),
  },
} as Record<Locale, Record<Namespace, ResourceLoader>>

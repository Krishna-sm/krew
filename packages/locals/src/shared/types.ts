import type authEn from "./locales/en/auth.json"
import type commonEn from "./locales/en/common.json"
import type departmentEn from "./locales/en/department.json"
import type designationEn from "./locales/en/designation.json"
import type employeeEn from "./locales/en/employee.json"
import type holidayEn from "./locales/en/holiday.json"
import type punchEn from "./locales/en/punch.json"
import type roleEn from "./locales/en/role.json"

export interface MasterTranslations {
  common: typeof commonEn
  auth: typeof authEn
  department: typeof departmentEn
  designation: typeof designationEn
  employee: typeof employeeEn
  holiday: typeof holidayEn
  punch: typeof punchEn
  role: typeof roleEn
}

type Prev = [never, 0, 1, 2, 3, 4, ...0[]]

export type NestedKeys<T, Depth extends number = 4> = [Depth] extends [never]
  ? never
  : T extends Record<string, unknown>
    ? {
        [K in keyof T & string]: T[K] extends Record<string, unknown>
          ? `${K}.${NestedKeys<T[K], Prev[Depth]>}` | K
          : K
      }[keyof T & string]
    : never

export type TranslationKey = {
  [N in keyof MasterTranslations]: `${N}.${NestedKeys<MasterTranslations[N]>}`
}[keyof MasterTranslations]

export type InterpolationParams = Record<string, string | number>

export type TranslateFn = (
  key: TranslationKey,
  params?: InterpolationParams
) => string

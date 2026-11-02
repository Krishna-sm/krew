export type TableAlign = "left" | "center" | "right"
export type TableDensity = "normal" | "compact"

export const TABLE_ALIGNS: readonly TableAlign[] = [
  "left",
  "center",
  "right",
] as const

export const TABLE_DENSITIES: readonly TableDensity[] = [
  "normal",
  "compact",
] as const

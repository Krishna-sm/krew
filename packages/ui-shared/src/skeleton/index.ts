export type SkeletonVariant = "text" | "circular" | "rectangular"
export type SkeletonRadius = "card" | "button" | "chip" | "none"

export const SKELETON_VARIANTS = [
  "text",
  "circular",
  "rectangular",
] as const satisfies readonly SkeletonVariant[]

export const SKELETON_RADII = [
  "card",
  "button",
  "chip",
  "none",
] as const satisfies readonly SkeletonRadius[]

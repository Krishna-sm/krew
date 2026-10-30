import {
  SKELETON_RADII,
  SKELETON_VARIANTS,
  type SkeletonRadius,
  type SkeletonVariant,
} from "@krew/ui-shared/skeleton"
import * as React from "react"
import { cn } from "../lib/utils"

export { SKELETON_RADII, SKELETON_VARIANTS }
export type { SkeletonRadius, SkeletonVariant }

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant
  width?: string | number
  height?: string | number
  radius?: SkeletonRadius
  className?: string
  style?: React.CSSProperties
}

const VARIANT_DEFAULT_CLASSES: Record<SkeletonVariant, string> = {
  text: "rounded h-4 w-full",
  circular: "rounded-full w-10 h-10 shrink-0",
  rectangular: "rounded-card w-full h-[120px]",
}

const RADIUS_CLASSES: Record<"card" | "button" | "chip" | "none", string> = {
  card: "rounded-card",
  button: "rounded-button",
  chip: "rounded-chip",
  none: "rounded-none",
}

export const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  function Skeleton(
    { variant = "text", width, height, radius, className, style, ...props },
    ref
  ) {
    const inlineStyle: React.CSSProperties = {
      ...(width !== undefined && { width }),
      ...(height !== undefined && { height }),
      ...style,
    }

    return (
      <div
        ref={ref}
        role="status"
        aria-hidden="true"
        className={cn(
          "skeleton-shimmer inline-block select-none",
          VARIANT_DEFAULT_CLASSES[variant],
          radius && RADIUS_CLASSES[radius],
          className
        )}
        style={inlineStyle}
        {...props}
      />
    )
  }
)

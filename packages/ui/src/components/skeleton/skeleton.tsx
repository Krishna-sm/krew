import type { SkeletonRadius, SkeletonVariant } from "@krew/ui-shared/skeleton"
import * as React from "react"

import { cn } from "../../lib/utils"

export interface SkeletonProps extends React.ComponentProps<"div"> {
  variant?: SkeletonVariant
  width?: string | number
  height?: string | number
  radius?: SkeletonRadius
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

export function Skeleton({
  ref,
  variant = "text",
  width,
  height,
  radius,
  className,
  style,
  ...props
}: SkeletonProps) {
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

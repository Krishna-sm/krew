import * as React from "react"
import { cn } from "../../lib/utils"

export type PlaygroundVariant = "framed" | "flush"

export interface PlaygroundProps extends React.HTMLAttributes<HTMLElement> {
  variant?: PlaygroundVariant
  className?: string
  children?: React.ReactNode
}

/**
 * Playground is the solitary layout canvas wrapper for web pages.
 * - `framed`: rounded surface card with border and subtle shadow.
 * - `flush`: edge-to-edge canvas without borders or outer margins.
 */
export function Playground({
  variant = "framed",
  className,
  children,
  ...props
}: PlaygroundProps) {
  return (
    <main
      data-playground="root"
      data-variant={variant}
      className={cn(
        "flex flex-col flex-1 min-h-0 bg-surface",
        variant === "framed"
          ? "m-3 sm:m-4 md:m-5 rounded-2xl border border-border shadow-xs overflow-hidden"
          : "border-0 rounded-none overflow-hidden",
        className
      )}
      {...props}
    >
      {children}
    </main>
  )
}

Playground.displayName = "Playground"

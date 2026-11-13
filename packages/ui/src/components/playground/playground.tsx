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
        "flex min-h-0 flex-1 flex-col bg-surface",
        variant === "framed"
          ? "m-3 overflow-hidden rounded-2xl border border-border shadow-xs sm:m-4 md:m-5"
          : "overflow-hidden rounded-none border-0",
        className
      )}
      {...props}
    >
      {children}
    </main>
  )
}

Playground.displayName = "Playground"

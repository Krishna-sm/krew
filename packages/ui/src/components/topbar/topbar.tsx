"use client"

import * as React from "react"
import { cn } from "../../lib/utils"

export interface TopbarProps extends React.HTMLAttributes<HTMLElement> {
  className?: string
  children?: React.ReactNode
}

function TopbarRoot({ className, children, ...props }: TopbarProps) {
  return (
    <header
      data-topbar="root"
      className={cn(
        "h-14 sm:h-16 shrink-0 w-full bg-surface border-b border-border flex items-center justify-between px-4 sm:px-6 gap-3 select-none z-10",
        className
      )}
      {...props}
    >
      {children}
    </header>
  )
}

export interface TopbarLeftProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  children?: React.ReactNode
}

function TopbarLeft({ className, children, ...props }: TopbarLeftProps) {
  return (
    <div
      data-topbar="left"
      className={cn(
        "flex items-center gap-3 min-w-0 flex-1 sm:flex-initial",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export interface TopbarRightProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string
  children?: React.ReactNode
}

function TopbarRight({ className, children, ...props }: TopbarRightProps) {
  return (
    <div
      data-topbar="right"
      className={cn("flex items-center gap-2.5 shrink-0 ml-auto", className)}
      {...props}
    >
      {children}
    </div>
  )
}

export type TopbarComponent = typeof TopbarRoot & {
  Left: typeof TopbarLeft
  Right: typeof TopbarRight
}

export const Topbar: TopbarComponent = Object.assign(TopbarRoot, {
  Left: TopbarLeft,
  Right: TopbarRight,
})

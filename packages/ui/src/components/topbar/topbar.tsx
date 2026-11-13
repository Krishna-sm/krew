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
        "z-10 flex h-14 w-full shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 select-none sm:h-16 sm:px-6",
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
        "flex min-w-0 flex-1 items-center gap-3 sm:flex-initial",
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
      className={cn("ml-auto flex shrink-0 items-center gap-2.5", className)}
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

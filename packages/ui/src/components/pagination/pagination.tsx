import * as React from "react"

import { cn } from "../../lib/utils"
import { Button, type ButtonProps } from "../button"
import { Icon } from "../icon"
import { Typography } from "../typography"

export interface PaginationRootProps extends React.HTMLAttributes<HTMLElement> {
  "aria-label"?: string
}

export function PaginationRoot({
  className,
  "aria-label": ariaLabel = "Pagination",
  children,
  ...props
}: PaginationRootProps) {
  return (
    <nav
      role="navigation"
      aria-label={ariaLabel}
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    >
      {children}
    </nav>
  )
}

export type PaginationContentProps = React.HTMLAttributes<HTMLUListElement>

export function PaginationContent({
  className,
  children,
  ...props
}: PaginationContentProps) {
  return (
    <ul
      className={cn(
        "m-0 flex list-none flex-row items-center gap-1 p-0",
        className
      )}
      {...props}
    >
      {children}
    </ul>
  )
}

export type PaginationItemProps = React.LiHTMLAttributes<HTMLLIElement>

export function PaginationItem({
  className,
  children,
  ...props
}: PaginationItemProps) {
  return (
    <li className={cn("list-none", className)} {...props}>
      {children}
    </li>
  )
}

export interface PaginationLinkProps extends Omit<
  ButtonProps,
  "variant" | "size"
> {
  isActive?: boolean
  page?: number
}

export function PaginationLink({
  className,
  isActive = false,
  page,
  children,
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      variant={isActive ? "secondary" : "ghost"}
      size="sm"
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "h-9 min-w-9 px-3 font-medium",
        isActive && "font-semibold shadow-xs",
        className
      )}
      {...props}
    >
      {children ?? page}
    </Button>
  )
}

export interface PaginationPreviousProps extends Omit<
  ButtonProps,
  "variant" | "size"
> {
  label?: string
  showLabel?: boolean
}

export function PaginationPrevious({
  className,
  label = "Previous",
  showLabel = true,
  children,
  "aria-label": ariaLabel,
  ...props
}: PaginationPreviousProps) {
  const resolvedAriaLabel =
    ariaLabel ?? (typeof children === "string" ? children : label)
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={resolvedAriaLabel}
      className={cn(
        "h-9 gap-1.5 px-2.5",
        !showLabel && "size-9 gap-0 p-0",
        className
      )}
      {...props}
    >
      <Icon name="ChevronLeft" size="sm" />
      {showLabel ? <span>{children ?? label}</span> : null}
    </Button>
  )
}

export interface PaginationNextProps extends Omit<
  ButtonProps,
  "variant" | "size"
> {
  label?: string
  showLabel?: boolean
}

export function PaginationNext({
  className,
  label = "Next",
  showLabel = true,
  children,
  "aria-label": ariaLabel,
  ...props
}: PaginationNextProps) {
  const resolvedAriaLabel =
    ariaLabel ?? (typeof children === "string" ? children : label)
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-label={resolvedAriaLabel}
      className={cn(
        "h-9 gap-1.5 px-2.5",
        !showLabel && "size-9 gap-0 p-0",
        className
      )}
      {...props}
    >
      {showLabel ? <span>{children ?? label}</span> : null}
      <Icon name="ChevronRight" size="sm" />
    </Button>
  )
}

export type PaginationEllipsisProps = React.HTMLAttributes<HTMLSpanElement>

export function PaginationEllipsis({
  className,
  ...props
}: PaginationEllipsisProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-9 w-9 items-center justify-center text-caption-12 text-text-muted select-none",
        className
      )}
      {...props}
    >
      &#8230;
    </span>
  )
}

export interface PaginationInfoProps extends React.HTMLAttributes<HTMLDivElement> {
  current: number
  pageSize: number
  total: number
}

export function PaginationInfo({
  current,
  pageSize,
  total,
  className,
  ...props
}: PaginationInfoProps) {
  const start = Math.min((current - 1) * pageSize + 1, total)
  const end = Math.min(current * pageSize, total)

  return (
    <div className={cn("text-body-14 text-text-muted", className)} {...props}>
      <Typography as="span" variant="body-14" color="text-muted">
        Showing{" "}
        <Typography as="span" variant="body-14-medium" color="text">
          {start}–{end}
        </Typography>{" "}
        of{" "}
        <Typography as="span" variant="body-14-medium" color="text">
          {total}
        </Typography>
      </Typography>
    </div>
  )
}

export const Pagination = Object.assign(PaginationRoot, {
  Root: PaginationRoot,
  Content: PaginationContent,
  Item: PaginationItem,
  Link: PaginationLink,
  Previous: PaginationPrevious,
  Next: PaginationNext,
  Ellipsis: PaginationEllipsis,
  Info: PaginationInfo,
})

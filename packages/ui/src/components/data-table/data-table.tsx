"use client"

import * as React from "react"

import { cn } from "../../lib/utils"
import { Skeleton } from "../skeleton"
import { Table } from "../table"

export type ColumnSkeletonKind =
  | "line"
  | "lines"
  | "line-badge"
  | "pill"
  | "avatar"
  | "checkbox"
  | "actions"
  | "none"

export type ColumnAlignment = "start" | "center" | "end"

export type Column<T> = {
  id: string
  header: React.ReactNode
  headerLabel?: string
  cell: (row: T) => React.ReactNode
  minWidth: number
  grow?: true | number
  numeric?: boolean
  align?: ColumnAlignment
  skeleton?: ColumnSkeletonKind | (() => React.ReactNode)
  className?: string
  hideBelow?: "phone" | 672 | 1024
}

export type CardsBelow = "phone" | 672 | 1024

export type DataTableLoadMore = {
  onLoadMore: () => void
  hasMore: boolean
  loading: boolean
}

export interface DataTableProps<T> {
  label: string
  columns: readonly Column<T>[]
  rows: readonly T[]
  mobileRows?: readonly T[]
  rowKey: (row: T) => string
  mobile: (row: T) => React.ReactNode
  cardsBelow?: CardsBelow
  onLayoutChange?: (layout: "table" | "cards") => void
  status: "loading" | "ready" | "error"
  pending?: boolean
  empty: React.ReactNode
  error?: React.ReactNode
  density?: "normal" | "compact"
  skeletonRows?: number
  cardGap?: number
  loadMore?: DataTableLoadMore
  onRowClick?: (row: T) => void
  rowSelected?: (row: T) => boolean
  rowDisabled?: (row: T) => boolean
  className?: string
}

function growWeight<T>(column: Column<T>): number {
  return column.grow === true ? 1 : (column.grow ?? 0)
}

function calculateGrowShares<T>(
  columns: readonly Column<T>[]
): Map<string, string> {
  const total = columns.reduce((sum, column) => sum + growWeight(column), 0)
  const shares = new Map<string, string>()
  if (total <= 0) return shares

  for (const column of columns) {
    if (column.grow) {
      shares.set(column.id, `${(growWeight(column) / total) * 100}%`)
    }
  }
  return shares
}

function cellAlignToTableAlign(
  align?: ColumnAlignment,
  numeric?: boolean
): "left" | "center" | "right" {
  if (numeric || align === "end") return "right"
  if (align === "center") return "center"
  return "left"
}

function SkeletonCell({ kind }: { kind: ColumnSkeletonKind }) {
  switch (kind) {
    case "none":
      return null
    case "pill":
      return <Skeleton className="h-5 w-16 rounded-chip" />
    case "avatar":
      return <Skeleton variant="circular" className="size-8" />
    case "checkbox":
      return <Skeleton className="size-4 rounded-sm" />
    case "lines":
      return (
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-full max-w-44 rounded-sm" />
          <Skeleton className="h-3 w-24 rounded-sm" />
        </div>
      )
    case "line-badge":
      return (
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-28 rounded-sm" />
          <Skeleton className="h-5 w-14 rounded-chip" />
        </div>
      )
    case "actions":
      return (
        <div className="flex items-center justify-end gap-2">
          <Skeleton className="size-8 rounded-button" />
          <Skeleton className="size-8 rounded-button" />
        </div>
      )
    default:
      return <Skeleton className="h-4 w-full max-w-36 rounded-sm" />
  }
}

function LoadMoreSentinel({ onLoadMore }: { onLoadMore: () => void }) {
  const callback = React.useRef(onLoadMore)
  React.useEffect(() => {
    callback.current = onLoadMore
  })

  const sentinelRef = React.useCallback((node: HTMLDivElement | null) => {
    if (!node || typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          callback.current()
        }
      },
      { rootMargin: "200px" }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={sentinelRef}
      aria-hidden="true"
      data-slot="data-table-load-more"
      className="h-1 w-full"
    />
  )
}

export function DataTable<T>({
  label,
  columns,
  rows,
  mobileRows,
  rowKey,
  mobile,
  cardsBelow = "phone",
  onLayoutChange,
  status,
  pending = false,
  empty,
  error,
  density = "normal",
  skeletonRows = 1,
  cardGap = 12,
  loadMore,
  onRowClick,
  rowSelected,
  rowDisabled,
  className,
}: DataTableProps<T>) {
  const shares = React.useMemo(() => calculateGrowShares(columns), [columns])

  React.useEffect(() => {
    if (!onLayoutChange) return
    const checkLayout = () => {
      const isMobile =
        cardsBelow === "phone"
          ? window.innerWidth < 640
          : window.innerWidth < cardsBelow
      onLayoutChange(isMobile ? "cards" : "table")
    }
    checkLayout()
    window.addEventListener("resize", checkLayout)
    return () => window.removeEventListener("resize", checkLayout)
  }, [cardsBelow, onLayoutChange])

  const isLoading = status === "loading"
  const isFailed = status === "error"
  const isEmpty = status === "ready" && rows.length === 0

  const desktopHideClass =
    cardsBelow === "phone" ? "max-sm:hidden" : "max-md:hidden"
  const mobileHideClass = cardsBelow === "phone" ? "sm:hidden" : "md:hidden"

  if (isFailed) {
    return (
      <div
        role="region"
        aria-label={label}
        className={cn("w-full py-6", className)}
      >
        {error ?? (
          <div className="rounded-card border border-border bg-surface p-8 text-center text-text-muted">
            Failed to load data. Please try again.
          </div>
        )}
      </div>
    )
  }

  if (isEmpty) {
    return (
      <div
        role="region"
        aria-label={label}
        className={cn("w-full py-6", className)}
      >
        {empty}
      </div>
    )
  }

  return (
    <div
      role="region"
      aria-label={label}
      data-pending={pending || undefined}
      aria-busy={isLoading || pending || undefined}
      className={cn("w-full transition-opacity", className)}
    >
      {/* Desktop view: structured Table */}
      <div className={desktopHideClass}>
        <Table density={density}>
          <Table.Caption className="sr-only">{label}</Table.Caption>
          <Table.Header>
            <Table.Row>
              {columns.map((column) => (
                <Table.Head
                  key={column.id}
                  align={cellAlignToTableAlign(column.align, column.numeric)}
                  style={{
                    width: shares.get(column.id) ?? `${column.minWidth}px`,
                    minWidth: `${column.minWidth}px`,
                  }}
                  className={column.className}
                >
                  {column.header}
                </Table.Head>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {isLoading
              ? Array.from({ length: skeletonRows }).map((_, index) => (
                  <Table.Row key={`skeleton-row-${index}`}>
                    {columns.map((column) => (
                      <Table.Cell
                        key={column.id}
                        align={cellAlignToTableAlign(
                          column.align,
                          column.numeric
                        )}
                        className={column.className}
                      >
                        {typeof column.skeleton === "function" ? (
                          column.skeleton()
                        ) : (
                          <SkeletonCell kind={column.skeleton ?? "line"} />
                        )}
                      </Table.Cell>
                    ))}
                  </Table.Row>
                ))
              : rows.map((row) => (
                  <Table.Row
                    key={rowKey(row)}
                    selected={rowSelected?.(row)}
                    interactive={Boolean(onRowClick)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    aria-disabled={rowDisabled?.(row) || undefined}
                    className={cn(
                      rowDisabled?.(row) && "pointer-events-none opacity-50"
                    )}
                  >
                    {columns.map((column) => (
                      <Table.Cell
                        key={column.id}
                        align={cellAlignToTableAlign(
                          column.align,
                          column.numeric
                        )}
                        className={column.className}
                      >
                        {column.cell(row)}
                      </Table.Cell>
                    ))}
                  </Table.Row>
                ))}
          </Table.Body>
        </Table>
      </div>

      {/* Mobile view: Responsive cards list without table header */}
      <div className={mobileHideClass}>
        {isLoading ? (
          <div
            className="flex flex-col"
            style={{ gap: `${cardGap}px` }}
            role="status"
            aria-label="Loading content"
          >
            {Array.from({ length: skeletonRows }).map((_, index) => (
              <div
                key={`mobile-skeleton-${index}`}
                className="rounded-card border border-border bg-surface p-4"
              >
                <div className="mb-3 flex items-center gap-3">
                  <Skeleton variant="circular" className="size-10" />
                  <div className="flex flex-1 flex-col gap-1.5">
                    <Skeleton className="h-4 w-32 rounded-sm" />
                    <Skeleton className="h-3 w-20 rounded-sm" />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2">
                  <Skeleton className="h-4 w-24 rounded-sm" />
                  <Skeleton className="h-8 w-16 rounded-button" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col" style={{ gap: `${cardGap}px` }}>
            {(mobileRows ?? rows).map((row) => (
              <React.Fragment key={rowKey(row)}>{mobile(row)}</React.Fragment>
            ))}

            {loadMore?.loading && (
              <div className="py-4 text-center">
                <div className="inline-flex items-center gap-2 text-caption-12-medium text-text-muted">
                  <Skeleton variant="circular" className="size-4" />
                  <span>Loading more...</span>
                </div>
              </div>
            )}

            {loadMore?.hasMore && !loadMore.loading && (
              <LoadMoreSentinel onLoadMore={loadMore.onLoadMore} />
            )}
          </div>
        )}
      </div>
    </div>
  )
}

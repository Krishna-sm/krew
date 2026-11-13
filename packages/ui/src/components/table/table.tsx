import type { TableAlign, TableDensity } from "@krew/ui-shared/table"
import * as React from "react"

import { cn } from "../../lib/utils"

interface TableContextValue {
  density: TableDensity
}

const TableContext = React.createContext<TableContextValue>({
  density: "normal",
})

export interface TableRootProps extends React.HTMLAttributes<HTMLTableElement> {
  containerClassName?: string
  density?: TableDensity
  bordered?: boolean
}

export function TableRoot({
  className,
  containerClassName,
  density = "normal",
  bordered = true,
  children,
  ...props
}: TableRootProps) {
  const contextValue = React.useMemo(() => ({ density }), [density])

  return (
    <TableContext.Provider value={contextValue}>
      <div
        className={cn(
          "w-full overflow-hidden rounded-card bg-surface",
          bordered && "border border-border",
          containerClassName
        )}
      >
        <div className="w-full overflow-x-auto">
          <table
            className={cn(
              "w-full border-collapse text-left text-body-14",
              className
            )}
            {...props}
          >
            {children}
          </table>
        </div>
      </div>
    </TableContext.Provider>
  )
}

export type TableHeaderProps = React.HTMLAttributes<HTMLTableSectionElement>

export function TableHeader({
  className,
  children,
  ...props
}: TableHeaderProps) {
  return (
    <thead className={cn("border-b border-border bg-bg", className)} {...props}>
      {children}
    </thead>
  )
}

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>

export function TableBody({ className, children, ...props }: TableBodyProps) {
  return (
    <tbody
      className={cn("divide-y divide-border bg-surface", className)}
      {...props}
    >
      {children}
    </tbody>
  )
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  interactive?: boolean
  selected?: boolean
}

export function TableRow({
  className,
  interactive = false,
  selected = false,
  children,
  ...props
}: TableRowProps) {
  return (
    <tr
      data-selected={selected || undefined}
      className={cn(
        "group transition-colors duration-150",
        interactive && "cursor-pointer",
        selected ? "bg-brand-soft" : "hover:bg-bg",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  )
}

const ALIGN_CLASSES: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
}

const DENSITY_PADDING: Record<TableDensity, string> = {
  normal: "py-3.5 px-4 text-body-14",
  compact: "py-2.5 px-3.5 text-caption-12",
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: TableAlign
}

export function TableHead({
  className,
  align = "left",
  children,
  ...props
}: TableHeadProps) {
  return (
    <th
      className={cn(
        "h-11 px-4 align-middle text-caption-12-medium font-medium whitespace-nowrap text-text-muted select-none",
        ALIGN_CLASSES[align],
        className
      )}
      {...props}
    >
      {children}
    </th>
  )
}

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: TableAlign
}

export function TableCell({
  className,
  align = "left",
  children,
  ...props
}: TableCellProps) {
  const { density } = React.useContext(TableContext)

  return (
    <td
      className={cn(
        "align-middle text-text",
        DENSITY_PADDING[density],
        ALIGN_CLASSES[align],
        className
      )}
      {...props}
    >
      {children}
    </td>
  )
}

export type TableFooterProps = React.HTMLAttributes<HTMLTableSectionElement>

export function TableFooter({
  className,
  children,
  ...props
}: TableFooterProps) {
  return (
    <tfoot
      className={cn(
        "border-t border-border bg-bg text-caption-12-medium font-medium text-text-muted",
        className
      )}
      {...props}
    >
      {children}
    </tfoot>
  )
}

export interface TableEmptyProps extends React.HTMLAttributes<HTMLTableCellElement> {
  colSpan?: number
}

export function TableEmpty({
  colSpan = 100,
  className,
  children,
  ...props
}: TableEmptyProps) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className={cn("px-4 py-14 text-center text-text-muted", className)}
        {...props}
      >
        {children}
      </td>
    </tr>
  )
}

export type TableCaptionProps = React.HTMLAttributes<HTMLTableCaptionElement>

export function TableCaption({
  className,
  children,
  ...props
}: TableCaptionProps) {
  return (
    <caption
      className={cn("mt-4 text-caption-12 text-text-muted", className)}
      {...props}
    >
      {children}
    </caption>
  )
}

export const Table = Object.assign(TableRoot, {
  Root: TableRoot,
  Header: TableHeader,
  Body: TableBody,
  Row: TableRow,
  Head: TableHead,
  Cell: TableCell,
  Footer: TableFooter,
  Empty: TableEmpty,
  Caption: TableCaption,
})

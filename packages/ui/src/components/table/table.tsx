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
          "w-full overflow-x-auto rounded-card bg-surface",
          bordered && "border border-border",
          containerClassName
        )}
      >
        <table
          className={cn("w-full border-collapse text-left", className)}
          {...props}
        >
          {children}
        </table>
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
    <thead
      className={cn("border-b border-border bg-bg/40", className)}
      {...props}
    >
      {children}
    </thead>
  )
}

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>

export function TableBody({ className, children, ...props }: TableBodyProps) {
  return (
    <tbody className={cn("divide-y divide-border", className)} {...props}>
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
  interactive = true,
  selected = false,
  children,
  ...props
}: TableRowProps) {
  return (
    <tr
      data-selected={selected || undefined}
      className={cn(
        "transition-colors",
        interactive && "hover:bg-bg/40",
        selected && "bg-brand-soft/40",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  )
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
  const alignClass: Record<TableAlign, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  }

  return (
    <th
      className={cn(
        "py-3 px-4 text-caption-12-medium text-text-muted font-semibold uppercase tracking-wider whitespace-nowrap",
        alignClass[align],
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

  const alignClass: Record<TableAlign, string> = {
    left: "text-left",
    center: "text-center",
    right: "text-right",
  }

  const densityPadding: Record<TableDensity, string> = {
    normal: "py-3.5 px-4 text-body-14",
    compact: "py-2 px-4 text-caption-12",
  }

  return (
    <td
      className={cn(
        "text-text align-middle",
        densityPadding[density],
        alignClass[align],
        className
      )}
      {...props}
    >
      {children}
    </td>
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
        className={cn("py-12 px-4 text-center text-text-muted", className)}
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
  Empty: TableEmpty,
  Caption: TableCaption,
})

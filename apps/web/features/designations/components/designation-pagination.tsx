"use client"

import { useT } from "@krew/locals/client"
import { getPaginationRange } from "@krew/ui-shared/pagination"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@krew/ui/components/pagination"
import { Typography } from "@krew/ui/components/typography"

export interface DesignationPaginationProps {
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
}

export function DesignationPagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: DesignationPaginationProps) {
  const { t } = useT()
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const range = getPaginationRange(page, totalPages, 1)

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalItems)

  const label = t("designation.pagination.showing", {
    start: startItem,
    end: endItem,
    total: totalItems,
  })

  return (
    <div className="flex w-full items-center justify-between gap-4 px-2 py-3">
      <Typography
        as="span"
        variant="caption-12"
        color="text-muted"
        className="shrink-0 whitespace-nowrap"
      >
        {label}
      </Typography>

      <Pagination className="mx-0 w-auto justify-end">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
              showLabel={false}
              aria-label="Previous page"
            />
          </PaginationItem>

          {range.map((item, index) => {
            if (item === "ellipsis") {
              return (
                <PaginationItem key={`ellipsis-${index}`}>
                  <PaginationEllipsis />
                </PaginationItem>
              )
            }

            return (
              <PaginationItem key={item}>
                <PaginationLink
                  isActive={item === page}
                  onClick={() => onPageChange(item)}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            )
          })}

          <PaginationItem>
            <PaginationNext
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              showLabel={false}
              aria-label="Next page"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}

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

export interface DepartmentPaginationProps {
  page: number
  pageSize: number
  totalItems: number
  onPageChange: (page: number) => void
}

export function DepartmentPagination({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: DepartmentPaginationProps) {
  const { t } = useT()
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const range = getPaginationRange(page, totalPages, 1)

  const startItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalItems)

  const label = t("department.pagination.showing", {
    start: startItem,
    end: endItem,
    total: totalItems,
  })

  if (totalPages <= 1 && totalItems <= pageSize) {
    return (
      <div className="flex items-center justify-between px-2 py-3 text-caption-12 text-text-muted">
        <Typography as="span" variant="caption-12" color="text-muted">
          {label}
        </Typography>
      </div>
    )
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2 py-3">
      <Typography as="span" variant="caption-12" color="text-muted">
        {label}
      </Typography>

      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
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
                  page={item}
                  isActive={item === page}
                  onClick={() => onPageChange(item)}
                />
              </PaginationItem>
            )
          })}

          <PaginationItem>
            <PaginationNext
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}

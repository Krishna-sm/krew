import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { InputGroup } from "@krew/ui/components/input"
import { Typography } from "@krew/ui/components/typography"

export interface DepartmentHeaderProps {
  searchQuery: string
  onSearchChange: (search: string) => void
  onAddClick: () => void
  totalCount?: number
}

export function DepartmentHeader({
  searchQuery,
  onSearchChange,
  onAddClick,
  totalCount,
}: DepartmentHeaderProps) {
  const { t } = useT()

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2.5">
          <Typography as="h1" variant="heading-20" color="text">
            {t("department.title")}
          </Typography>
          {totalCount !== undefined && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-chip text-caption-12-medium bg-bg text-text-muted border border-border">
              {totalCount}
            </span>
          )}
        </div>
        <Typography as="p" variant="body-14" color="text-muted">
          {t("department.subtitle")}
        </Typography>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="w-full sm:w-64">
          <InputGroup className="h-10">
            <InputGroup.Prefix>
              <Icon name="Search" size="sm" color="text-muted" />
            </InputGroup.Prefix>
            <InputGroup.Input
              placeholder={t("department.searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="text-body-14"
            />
            {searchQuery && (
              <InputGroup.Suffix>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onSearchChange("")}
                  className="h-6 w-6 p-0 text-text-muted hover:text-text"
                  aria-label={t("department.actions.clearSearch")}
                >
                  <Icon name="X" size="sm" color="text-muted" />
                </Button>
              </InputGroup.Suffix>
            )}
          </InputGroup>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onAddClick}
          className="h-10 px-4 font-medium whitespace-nowrap"
        >
          <Icon name="Plus" size="sm" color="surface" />
          {t("department.actions.add")}
        </Button>
      </div>
    </div>
  )
}

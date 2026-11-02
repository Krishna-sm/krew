import type { DepartmentSummaryResponse } from "@krew/contracts-department"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Table } from "@krew/ui/components/table"
import { Typography } from "@krew/ui/components/typography"
import { Avatar } from "../../../components/avatar"

export interface DepartmentTableProps {
  departments: DepartmentSummaryResponse[]
  isLoading?: boolean
  onEdit: (department: DepartmentSummaryResponse) => void
  onArchive: (department: DepartmentSummaryResponse) => void
  onUnarchive?: (department: DepartmentSummaryResponse) => void
  onTransferMembers?: (department: DepartmentSummaryResponse) => void
  onViewMembers?: (department: DepartmentSummaryResponse) => void
}

export function DepartmentTable({
  departments,
  isLoading = false,
  onEdit,
  onArchive,
  onUnarchive,
  onTransferMembers,
  onViewMembers,
}: DepartmentTableProps) {
  const { t } = useT()

  if (isLoading) {
    return (
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.Head>{t("department.table.name")}</Table.Head>
            <Table.Head>{t("department.table.code")}</Table.Head>
            <Table.Head>{t("department.table.lead")}</Table.Head>
            <Table.Head align="right">
              {t("department.table.members")}
            </Table.Head>
            <Table.Head>{t("department.table.status")}</Table.Head>
            <Table.Head align="right">
              {t("department.table.actions")}
            </Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {Array.from({ length: 4 }).map((_, index) => (
            <Table.Row key={`skeleton-${index}`}>
              <Table.Cell>
                <div className="flex flex-col gap-1.5 py-1">
                  <Skeleton width={140} height={16} />
                  <Skeleton width={80} height={12} />
                </div>
              </Table.Cell>
              <Table.Cell>
                <Skeleton width={50} height={20} radius="chip" />
              </Table.Cell>
              <Table.Cell>
                <div className="flex items-center gap-2">
                  <Skeleton variant="circular" width={28} height={28} />
                  <Skeleton width={90} height={14} />
                </div>
              </Table.Cell>
              <Table.Cell align="right">
                <Skeleton width={30} height={16} />
              </Table.Cell>
              <Table.Cell>
                <Skeleton width={60} height={20} radius="chip" />
              </Table.Cell>
              <Table.Cell align="right">
                <div className="flex justify-end gap-1">
                  <Skeleton width={60} height={28} radius="button" />
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    )
  }

  return (
    <Table>
      <Table.Header>
        <Table.Row>
          <Table.Head>{t("department.table.name")}</Table.Head>
          <Table.Head>{t("department.table.code")}</Table.Head>
          <Table.Head>{t("department.table.lead")}</Table.Head>
          <Table.Head align="right">{t("department.table.members")}</Table.Head>
          <Table.Head>{t("department.table.status")}</Table.Head>
          <Table.Head align="right">{t("department.table.actions")}</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {departments.length === 0 ? (
          <Table.Empty colSpan={6}>
            <div className="flex flex-col items-center justify-center gap-2 py-8">
              <div className="flex size-12 items-center justify-center rounded-button bg-bg text-text-muted border border-border">
                <Icon name="UsersThree" size="md" color="text-muted" />
              </div>
              <Typography as="span" variant="body-14-medium" color="text">
                {t("department.empty.title")}
              </Typography>
              <Typography as="span" variant="caption-12" color="text-muted">
                {t("department.empty.description")}
              </Typography>
            </div>
          </Table.Empty>
        ) : (
          departments.map((dept) => {
            const isArchived = Boolean(dept.archivedAt)
            const slugDisplay = `/${dept.slug}`
            const memberCountUnit =
              dept.memberCount === 1
                ? t("department.table.member")
                : t("department.table.membersPlural")

            return (
              <Table.Row key={dept.id}>
                <Table.Cell>
                  <div className="flex flex-col gap-0.5">
                    <Typography as="span" variant="body-14-medium" color="text">
                      {dept.name}
                    </Typography>
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="font-mono"
                    >
                      {slugDisplay}
                    </Typography>
                  </div>
                </Table.Cell>

                <Table.Cell>
                  <Badge variant="neutral">
                    <Badge.Label>{dept.code}</Badge.Label>
                  </Badge>
                </Table.Cell>

                <Table.Cell>
                  {dept.lead ? (
                    <div className="flex items-center gap-2">
                      <Avatar
                        name={dept.lead.name}
                        src={dept.lead.image}
                        size="xs"
                      />
                      <div className="flex flex-col">
                        <Typography
                          as="span"
                          variant="caption-12-medium"
                          color="text"
                        >
                          {dept.lead.name}
                        </Typography>
                        <Typography
                          as="span"
                          variant="caption-12"
                          color="text-muted"
                        >
                          {dept.lead.email}
                        </Typography>
                      </div>
                    </div>
                  ) : (
                    <Typography
                      as="span"
                      variant="caption-12"
                      color="text-muted"
                      className="italic"
                    >
                      {t("department.table.noLead")}
                    </Typography>
                  )}
                </Table.Cell>

                <Table.Cell align="right">
                  {onViewMembers ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewMembers(dept)}
                      className="h-auto px-1.5 py-0.5 text-body-14 text-text hover:text-brand-text"
                    >
                      <span>{dept.memberCount}</span>
                      <span className="text-text-muted text-caption-12 ml-1">
                        {memberCountUnit}
                      </span>
                    </Button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-body-14 text-text">
                      <span>{dept.memberCount}</span>
                      <span className="text-text-muted text-caption-12">
                        {memberCountUnit}
                      </span>
                    </span>
                  )}
                </Table.Cell>

                <Table.Cell>
                  {isArchived ? (
                    <Badge variant="neutral">
                      <Badge.Dot />
                      <Badge.Label>
                        {t("department.status.archived")}
                      </Badge.Label>
                    </Badge>
                  ) : (
                    <Badge variant="success">
                      <Badge.Dot />
                      <Badge.Label>{t("department.status.active")}</Badge.Label>
                    </Badge>
                  )}
                </Table.Cell>

                <Table.Cell align="right">
                  <div className="flex items-center justify-end gap-1.5">
                    {isArchived && onUnarchive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onUnarchive(dept)}
                        aria-label={`${t("department.actions.unarchive")} ${dept.name}`}
                        className="h-8 px-2.5 text-caption-12-medium text-brand-text hover:bg-brand-soft"
                      >
                        <Icon name="ArrowsClockwise" size="sm" />
                        {t("department.actions.unarchive")}
                      </Button>
                    )}

                    {!isArchived && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(dept)}
                        aria-label={`${t("department.actions.edit")} ${dept.name}`}
                        className="h-8 px-2.5 text-caption-12-medium"
                      >
                        <Icon
                          name="PencilSimple"
                          size="sm"
                          color="text-muted"
                        />
                        {t("department.actions.edit")}
                      </Button>
                    )}

                    {!isArchived &&
                      dept.memberCount > 0 &&
                      onTransferMembers && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onTransferMembers(dept)}
                          className="h-8 px-2.5 text-caption-12-medium text-text-muted hover:text-text"
                        >
                          {t("department.actions.transfer")}
                        </Button>
                      )}

                    {!isArchived && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onArchive(dept)}
                        aria-label={`${t("department.actions.archive")} ${dept.name}`}
                        className="h-8 px-2.5 text-caption-12-medium text-status-rejected hover:bg-status-rejected-bg"
                      >
                        {t("department.actions.archive")}
                      </Button>
                    )}
                  </div>
                </Table.Cell>
              </Table.Row>
            )
          })
        )}
      </Table.Body>
    </Table>
  )
}

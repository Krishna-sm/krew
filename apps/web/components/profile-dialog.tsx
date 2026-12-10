"use client"

import type { PublicManagerSummary } from "@krew/contracts-access-control"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Card } from "@krew/ui/components/card"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Typography } from "@krew/ui/components/typography"

import { Avatar } from "@/components/avatar"

export interface ProfileDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  name?: string | null
  email?: string | null
  phoneNumber?: string | null
  image?: string | null
  role?: string | null
  manager: PublicManagerSummary | null
  isLoading?: boolean
}

export function ProfileDialog({
  open,
  onOpenChange,
  name,
  email,
  phoneNumber,
  image,
  role,
  manager,
  isLoading = false,
}: ProfileDialogProps) {
  const { t } = useT()

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Backdrop />
      <Modal.Content className="sm:max-w-md">
        <Modal.Header>
          <Modal.Title>{t("common.profile.title")}</Modal.Title>
          <Modal.CloseButton />
        </Modal.Header>
        <Modal.Body className="space-y-4">
          <div className="flex items-center gap-3.5 rounded-card border border-border bg-bg p-4">
            <Avatar
              size="lg"
              name={name ?? undefined}
              src={image ?? undefined}
              decorative
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Typography
                  as="p"
                  variant="subhead-16"
                  color="text"
                  className="truncate font-semibold"
                >
                  {name ?? t("common.profile.teamMember")}
                </Typography>
                {role ? (
                  <Badge variant="neutral">
                    <Badge.Label>{role}</Badge.Label>
                  </Badge>
                ) : null}
              </div>
              {email ? (
                <Typography
                  as="p"
                  variant="caption-12"
                  color="text-muted"
                  className="truncate"
                >
                  {email}
                </Typography>
              ) : null}
              {phoneNumber ? (
                <Typography
                  as="p"
                  variant="caption-12"
                  color="text-muted"
                  className="truncate"
                >
                  {phoneNumber}
                </Typography>
              ) : null}
            </div>
          </div>

          <Card padding="md" data-testid="profile-dialog-reporting-manager">
            <Card.Header className="flex-row items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-chip border border-border bg-bg">
                <Icon name="Users" size="sm" color="brand-text" />
              </div>
              <Card.Title as="h4" variant="subhead-16">
                {t("common.profile.reportingManager")}
              </Card.Title>
            </Card.Header>

            <Card.Content className="mt-3">
              {isLoading ? (
                <div
                  className="space-y-2"
                  data-testid="profile-dialog-reporting-manager-loading"
                >
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56" />
                </div>
              ) : manager === null ? (
                <Typography
                  as="p"
                  variant="caption-12"
                  color="text-muted"
                  data-testid="profile-dialog-reporting-manager-empty"
                >
                  {t("common.profile.noReportingManager")}
                </Typography>
              ) : (
                <div
                  className="space-y-3 border-t border-border pt-3"
                  data-testid="profile-dialog-reporting-manager-details"
                >
                  <div className="flex items-center gap-3">
                    <Avatar size="md" name={manager.name} decorative />
                    <div className="min-w-0 flex-1">
                      <Typography
                        as="p"
                        variant="body-14-medium"
                        color="text"
                        className="truncate"
                        data-testid="profile-dialog-manager-name"
                      >
                        {manager.name}
                      </Typography>
                      <Typography
                        as="p"
                        variant="caption-12"
                        color="text-muted"
                        className="truncate"
                        data-testid="profile-dialog-manager-designation"
                      >
                        {manager.designation ??
                          t("common.profile.noDesignation")}
                      </Typography>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {[
                      {
                        label: t("common.profile.department"),
                        value:
                          manager.department ??
                          t("common.profile.noDepartment"),
                        testId: "profile-dialog-manager-department",
                      },
                      {
                        label: t("common.profile.email"),
                        value: manager.email,
                        testId: "profile-dialog-manager-email",
                      },
                      {
                        label: t("common.profile.phone"),
                        value: manager.phoneNumber,
                        testId: "profile-dialog-manager-phone",
                      },
                    ].map((row) => (
                      <div
                        key={row.testId}
                        className="flex items-center justify-between gap-4"
                      >
                        <Typography
                          as="span"
                          variant="caption-12"
                          color="text-muted"
                        >
                          {row.label}
                        </Typography>
                        <Typography
                          as="span"
                          variant="caption-12-medium"
                          color="text"
                          className="truncate text-right"
                          data-testid={row.testId}
                        >
                          {row.value}
                        </Typography>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card.Content>
          </Card>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  )
}

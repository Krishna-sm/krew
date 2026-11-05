"use client"

import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Modal } from "@krew/ui/components/modal"
import { Table } from "@krew/ui/components/table"
import { Typography } from "@krew/ui/components/typography"
import type { ChangedCell } from "../hooks"

export interface ReviewChangesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  changedCells: readonly ChangedCell[]
  isApplying: boolean
  onApply: () => Promise<void> | void
}

export function ReviewChangesModal({
  open,
  onOpenChange,
  changedCells,
  isApplying,
  onApply,
}: ReviewChangesModalProps) {
  const { t } = useT()

  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Content className="max-w-2xl">
        <Modal.Header>
          <Modal.Title>{t("role.reviewModal.title")}</Modal.Title>
          <Modal.Description>
            {t("role.reviewModal.description")}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="max-h-96 overflow-y-auto">
          <Table bordered={true} density="compact">
            <Table.Header>
              <Table.Row>
                <Table.Head align="left">
                  {t("role.reviewModal.role")}
                </Table.Head>
                <Table.Head align="left">
                  {t("role.reviewModal.resource")}
                </Table.Head>
                <Table.Head align="left">
                  {t("role.reviewModal.action")}
                </Table.Head>
                <Table.Head align="right">
                  {t("role.reviewModal.next")}
                </Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {changedCells.map((change) => {
                const isGranted = change.toScopes.includes("all")
                const resourceLabel = t(
                  `role.resources.${change.resource}` as "role.resources.departments"
                )
                const actionLabel = t(
                  `role.table.actions.${change.action}` as "role.table.actions.view"
                )

                return (
                  <Table.Row
                    key={`${change.roleId}-${change.resource}-${change.action}`}
                  >
                    <Table.Cell align="left">
                      <Typography
                        variant="body-14-medium"
                        className="capitalize"
                      >
                        {change.roleName.replace(/_/g, " ")}
                      </Typography>
                    </Table.Cell>
                    <Table.Cell align="left">
                      <Typography variant="body-14" color="text-muted">
                        {resourceLabel}
                      </Typography>
                    </Table.Cell>
                    <Table.Cell align="left">
                      <Typography variant="body-14">{actionLabel}</Typography>
                    </Table.Cell>
                    <Table.Cell align="right">
                      {isGranted ? (
                        <Badge variant="success">
                          {t("role.reviewModal.granted")}
                        </Badge>
                      ) : (
                        <Badge variant="danger">
                          {t("role.reviewModal.denied")}
                        </Badge>
                      )}
                    </Table.Cell>
                  </Table.Row>
                )
              })}
            </Table.Body>
          </Table>
        </Modal.Body>

        <Modal.Footer className="border-t-0 pt-3">
          <Button
            variant="ghost"
            onClick={() => onOpenChange(false)}
            disabled={isApplying}
          >
            <Typography variant="body-14-medium">
              {t("role.reviewModal.cancel")}
            </Typography>
          </Button>
          <Button variant="primary" loading={isApplying} onClick={onApply}>
            <Typography variant="body-14-medium">
              {t("role.reviewModal.confirmApply")}
            </Typography>
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

"use client"

import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { Avatar } from "../../../components/avatar"

export interface TransferMemberItem {
  id: string
  name: string
  email: string
  image?: string | null
}

export interface TransferMembersModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sourceDesignation: DesignationSummaryResponse | null
  availableDesignations: DesignationSummaryResponse[]
  members?: TransferMemberItem[]
  onTransfer: (
    targetDesignationId: string,
    userIds: string[]
  ) => Promise<void> | void
  isTransferring?: boolean
}

export function TransferMembersModal({
  open,
  onOpenChange,
  sourceDesignation,
  availableDesignations,
  members = [],
  onTransfer,
  isTransferring = false,
}: TransferMembersModalProps) {
  const { t } = useT()
  const [targetDesignationId, setTargetDesignationId] =
    React.useState<string>("")
  const [error, setError] = React.useState<string | null>(null)

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setTargetDesignationId("")
      setError(null)
    }
    onOpenChange(nextOpen)
  }

  if (!sourceDesignation) return null

  const eligibleTargets = availableDesignations.filter(
    (desig) => desig.id !== sourceDesignation.id && !desig.archivedAt
  )

  const handleTransfer = async () => {
    if (!targetDesignationId) {
      setError(t("designation.transfer.targetPlaceholder"))
      return
    }

    const userIds = members.map((m) => m.id)
    if (userIds.length === 0) {
      return
    }

    await onTransfer(targetDesignationId, userIds)
    setTargetDesignationId("")
    setError(null)
    handleClose(false)
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-[32rem] sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("designation.transfer.title")}</Modal.Title>
          <Modal.Description>
            {t("designation.transfer.description")}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-4">
          <Field invalid={Boolean(error)}>
            <Field.Label htmlFor="target-desig">
              {t("designation.transfer.targetLabel")}
            </Field.Label>
            <Select
              id="target-desig"
              aria-label={t("designation.transfer.targetLabel")}
              value={targetDesignationId}
              onValueChange={(val) => {
                setTargetDesignationId(val)
                setError(null)
              }}
              placeholder={t("designation.transfer.targetPlaceholder")}
            >
              {eligibleTargets.map((desig) => (
                <SelectOption key={desig.id} value={desig.id}>
                  {desig.name}
                </SelectOption>
              ))}
            </Select>
            {error && <Field.Error>{error}</Field.Error>}
          </Field>

          {members.length > 0 && (
            <div className="space-y-2">
              <Typography
                as="span"
                variant="caption-12-medium"
                color="text-muted"
              >
                {t("designation.transfer.membersToTransfer", {
                  count: members.length,
                })}
              </Typography>
              <div className="max-h-40 overflow-y-auto rounded-button border border-border bg-bg/50 divide-y divide-border p-1">
                {members.map((member) => (
                  <div
                    key={member.id}
                    className="flex items-center gap-2.5 px-3 py-2"
                  >
                    <Avatar name={member.name} src={member.image} size="xs" />
                    <div className="flex flex-col min-w-0">
                      <Typography
                        as="span"
                        variant="caption-12-medium"
                        color="text"
                        className="truncate"
                      >
                        {member.name}
                      </Typography>
                      <Typography
                        as="span"
                        variant="caption-12"
                        color="text-muted"
                        className="truncate"
                      >
                        {member.email}
                      </Typography>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Modal.Body>

        <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleClose(false)}
            disabled={isTransferring}
          >
            {t("designation.transfer.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleTransfer}
            disabled={isTransferring || !targetDesignationId}
          >
            {isTransferring
              ? t("designation.transfer.submitting")
              : t("designation.transfer.submit", {
                  count: members.length,
                })}
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

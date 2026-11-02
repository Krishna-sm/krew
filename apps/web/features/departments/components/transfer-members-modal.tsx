"use client"

import type {
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
} from "@krew/contracts-department"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Field } from "@krew/ui/components/field"
import { Modal } from "@krew/ui/components/modal"
import { Select, SelectOption } from "@krew/ui/components/select"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { Avatar } from "../../../components/avatar"

export interface TransferMembersModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  sourceDepartment: DepartmentSummaryResponse | null
  availableDepartments: DepartmentSummaryResponse[]
  members?: DepartmentMemberResponse[]
  onTransfer: (
    targetDepartmentId: string,
    userIds: string[]
  ) => Promise<void> | void
  isTransferring?: boolean
}

export function TransferMembersModal({
  open,
  onOpenChange,
  sourceDepartment,
  availableDepartments,
  members = [],
  onTransfer,
  isTransferring = false,
}: TransferMembersModalProps) {
  const { t } = useT()
  const [targetDeptId, setTargetDeptId] = React.useState<string>("")
  const [error, setError] = React.useState<string | null>(null)

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      setTargetDeptId("")
      setError(null)
    }
    onOpenChange(nextOpen)
  }

  if (!sourceDepartment) return null

  const eligibleTargets = availableDepartments.filter(
    (dept) => dept.id !== sourceDepartment.id && !dept.archivedAt
  )

  const handleTransfer = async () => {
    if (!targetDeptId) {
      setError(t("department.transfer.selectTargetError"))
      return
    }

    const userIds = members.map((m) => m.id)
    if (userIds.length === 0) {
      setError(t("department.transfer.noMembersError"))
      return
    }

    await onTransfer(targetDeptId, userIds)
    setTargetDeptId("")
    setError(null)
  }

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Backdrop />
      <Modal.Content className="sm:w-[32rem] sm:min-w-lg sm:max-w-xl">
        <Modal.Header>
          <Modal.Title>{t("department.transfer.title")}</Modal.Title>
          <Modal.Description>
            {t("department.transfer.description", {
              name: sourceDepartment.name,
            })}
          </Modal.Description>
          <Modal.CloseButton />
        </Modal.Header>

        <Modal.Body className="space-y-4">
          <Field invalid={Boolean(error)}>
            <Field.Label htmlFor="target-dept">
              {t("department.transfer.targetLabel")}
            </Field.Label>
            <Select
              value={targetDeptId}
              onValueChange={(val) => {
                setTargetDeptId(val)
                setError(null)
              }}
              placeholder={t("department.transfer.targetPlaceholder")}
            >
              {eligibleTargets.map((dept) => {
                const deptLabel = `${dept.name} (${dept.code})`
                return (
                  <SelectOption key={dept.id} value={dept.id}>
                    {deptLabel}
                  </SelectOption>
                )
              })}
            </Select>
            {error && <Field.Error>{error}</Field.Error>}
          </Field>

          <div className="space-y-2">
            <Typography
              as="span"
              variant="caption-12-medium"
              color="text-muted"
            >
              {t("department.transfer.membersToTransfer", {
                count: members.length,
              })}
            </Typography>
            <div className="max-h-40 overflow-y-auto rounded-button border border-border bg-bg/50 divide-y divide-border p-1">
              {members.length === 0 ? (
                <div className="p-3 text-center text-caption-12 text-text-muted">
                  {t("department.transfer.loadingMembers")}
                </div>
              ) : (
                members.map((member) => (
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
                ))
              )}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="border-t-0 pt-2 sm:pt-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => handleClose(false)}
            disabled={isTransferring}
          >
            {t("department.transfer.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={handleTransfer}
            disabled={isTransferring || !targetDeptId || members.length === 0}
          >
            {isTransferring
              ? t("department.transfer.submitting")
              : t("department.transfer.submit", { count: members.length })}
          </Button>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  )
}

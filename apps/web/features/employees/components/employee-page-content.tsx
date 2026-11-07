"use client"

import { HasPermission } from "@/lib/access-control"
import type { CreateEmployeeInput } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { EmptyState } from "@krew/ui/components/empty-state"
import { Icon } from "@krew/ui/components/icon"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import * as React from "react"
import { useCreateEmployeeMutation } from "../api"
import { CreateEmployeeModal } from "./create-employee-modal"

export function EmployeePageContent() {
  const { t } = useT()
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)

  const createEmployeeMutation = useCreateEmployeeMutation()

  const handleCreateEmployee = async (data: CreateEmployeeInput) => {
    const res = await createEmployeeMutation.mutateAsync(data)
    toast.success(t("employee.notifications.created", { name: res.name }))
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Typography as="h1" variant="heading-20" color="text">
            {t("employee.title")}
          </Typography>
          <Typography as="p" variant="body-14" color="text-muted">
            {t("employee.subtitle")}
          </Typography>
        </div>

        <HasPermission resource="employees" action="create" fallback={null}>
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsCreateOpen(true)}
            className="h-10 px-4 font-medium whitespace-nowrap"
            data-testid="create-employee-btn"
          >
            <Icon name="Plus" size="sm" color="surface" />
            {t("employee.actions.add")}
          </Button>
        </HasPermission>
      </div>

      {/* Empty state: employee directory listing arrives in future v2 */}
      <div className="flex flex-col flex-1 min-h-0 items-center justify-center p-6">
        <EmptyState
          variant="transparent"
          media="empty"
          title={t("employee.empty.title")}
          description={t("employee.empty.description")}
          testID="employee-empty-state"
        />
      </div>

      {/* Create Modal */}
      <CreateEmployeeModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={handleCreateEmployee}
        isSubmitting={createEmployeeMutation.isPending}
      />
    </div>
  )
}

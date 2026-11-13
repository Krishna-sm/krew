"use client"

import type { CreateEmployeeInput } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Notice } from "@krew/ui/components/notice"
import { toast } from "@krew/ui/components/toast"
import { useRouter } from "next/navigation"

import { HasPermission } from "@/lib/access-control"

import { useCreateEmployeeMutation } from "../api"
import { EmployeeForm } from "./employee-form"

export function CreateEmployeePageContent() {
  const { t } = useT()
  const router = useRouter()
  const createEmployeeMutation = useCreateEmployeeMutation()

  const handleCreate = async (data: CreateEmployeeInput) => {
    const res = await createEmployeeMutation.mutateAsync(data)
    toast.success(t("employee.notifications.created", { name: res.name }))
    router.push("/employees")
  }

  const handleBack = () => {
    router.push("/employees")
  }

  return (
    <HasPermission
      resource="employees"
      action="create"
      fallback={
        <div className="flex flex-1 items-center justify-center p-8">
          <div className="w-full max-w-md">
            <Notice
              variant="danger"
              title={t("employee.forbidden.title")}
              description={t("employee.forbidden.description")}
            />
          </div>
        </div>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col p-6">
        <EmployeeForm
          title={t("employee.create.title")}
          description={t("employee.create.description")}
          onSubmit={handleCreate}
          onBack={handleBack}
          isSubmitting={createEmployeeMutation.isPending}
        />
      </div>
    </HasPermission>
  )
}

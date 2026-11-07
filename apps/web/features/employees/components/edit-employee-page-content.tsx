"use client"

import { HasPermission } from "@/lib/access-control"
import type { CreateEmployeeInput } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Notice } from "@krew/ui/components/notice"
import { Skeleton } from "@krew/ui/components/skeleton"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import { useParams, useRouter } from "next/navigation"
import { useEmployeeQuery, useUpdateEmployeeMutation } from "../api"
import { EmployeeForm } from "./employee-form"

export interface EditEmployeePageContentProps {
  id?: string
}

export function EditEmployeePageContent({
  id: propId,
}: EditEmployeePageContentProps = {}) {
  const { t } = useT()
  const router = useRouter()
  const params = useParams<{ id?: string }>()
  const id = propId ?? params?.id ?? ""
  const employeeQuery = useEmployeeQuery(id)
  const updateEmployeeMutation = useUpdateEmployeeMutation(id)

  const handleUpdate = async (data: CreateEmployeeInput) => {
    const res = await updateEmployeeMutation.mutateAsync({
      name: data.name,
      phoneNumber: data.phoneNumber,
      email: data.email,
      departmentId: data.departmentId,
      designationId: data.designationId,
      roleId: data.roleId,
      image: data.image,
    })
    toast.success(t("employee.notifications.updated", { name: res.name }))
    router.push(`/employees/${res.id}`)
  }

  const handleBack = () => {
    router.push(id ? `/employees/${id}` : "/employees")
  }

  return (
    <HasPermission
      resource="employees"
      action="edit"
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
      <div className="flex flex-col flex-1 min-h-0 p-6">
        {employeeQuery.isLoading ? (
          <div className="w-full space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : employeeQuery.isError || !employeeQuery.data ? (
          <div className="flex flex-col gap-4 max-w-md p-6 bg-surface rounded-card">
            <Typography as="p" variant="body-14" color="text-muted">
              {t("employee.edit.notFound")}
            </Typography>
            <Button variant="secondary" onClick={handleBack}>
              {t("common.actions.back")}
            </Button>
          </div>
        ) : (
          <EmployeeForm
            title={t("employee.edit.title")}
            description={t("employee.edit.description")}
            defaultValues={{
              id: employeeQuery.data.id,
              name: employeeQuery.data.name,
              phoneNumber: employeeQuery.data.phoneNumber,
              email: employeeQuery.data.email,
              departmentId: employeeQuery.data.departmentId ?? "",
              designationId: employeeQuery.data.designationId ?? "",
              roleId: employeeQuery.data.roleId,
              image: employeeQuery.data.image ?? null,
            }}
            onSubmit={handleUpdate}
            onBack={handleBack}
            isSubmitting={updateEmployeeMutation.isPending}
          />
        )}
      </div>
    </HasPermission>
  )
}

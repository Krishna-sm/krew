"use client"

import type { CreateEmployeeInput } from "@krew/contracts-employee"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Modal } from "@krew/ui/components/modal"
import { Notice } from "@krew/ui/components/notice"
import { Skeleton } from "@krew/ui/components/skeleton"
import { Tabs } from "@krew/ui/components/tabs"
import { toast } from "@krew/ui/components/toast"
import { Typography } from "@krew/ui/components/typography"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import * as React from "react"

import { HasPermission } from "@/lib/access-control"

import {
  useEmployeeQuery,
  useUpdateEmployeeMutation,
  useUpdateWeeklyScheduleMutation,
} from "../api"
import { EmployeeForm } from "./employee-form"
import { EmployeeShiftEditForm } from "./employee-shift-edit-form"

export interface EditEmployeePageContentProps {
  id?: string
}

export function EditEmployeePageContent({
  id: propId,
}: EditEmployeePageContentProps = {}) {
  const { t } = useT()
  const router = useRouter()
  const searchParams = useSearchParams()
  const params = useParams<{ id?: string }>()
  const id = propId ?? params?.id ?? ""

  const activeTab = searchParams?.get("activeTab") || "personal"

  const employeeQuery = useEmployeeQuery(id)
  const updateEmployeeMutation = useUpdateEmployeeMutation(id)
  const updateWeeklyScheduleMutation = useUpdateWeeklyScheduleMutation()

  const [isPersonalDirty, setIsPersonalDirty] = React.useState(false)
  const [isShiftDirty, setIsShiftDirty] = React.useState(false)
  const [resetKey, setResetKey] = React.useState(0)
  const [confirmSaveOpen, setConfirmSaveOpen] = React.useState(false)
  const [unsavedModalOpen, setUnsavedModalOpen] = React.useState(false)
  const [pendingTab, setPendingTab] = React.useState<string | null>(null)

  const isCurrentTabDirty =
    activeTab === "shift" ? isShiftDirty : isPersonalDirty

  const activeFormId =
    activeTab === "shift" ? "employee-shift-form" : "employee-personal-form"
  const isSubmitting =
    activeTab === "shift"
      ? updateWeeklyScheduleMutation.isPending
      : updateEmployeeMutation.isPending

  const navigateToTab = (tabStr: string) => {
    const nextParams = new URLSearchParams(searchParams?.toString())
    nextParams.set("activeTab", tabStr)
    router.replace(`/employees/${id}/edit?${nextParams.toString()}`)
  }

  const handleTabChange = (nextTab: string | number) => {
    const tabStr = String(nextTab)
    if (tabStr === activeTab) return
    if (isCurrentTabDirty) {
      setPendingTab(tabStr)
      setUnsavedModalOpen(true)
      return
    }
    navigateToTab(tabStr)
  }

  const handleDiscardAndSwitch = () => {
    setResetKey((k) => k + 1)
    setIsPersonalDirty(false)
    setIsShiftDirty(false)
    setUnsavedModalOpen(false)
    if (pendingTab) {
      navigateToTab(pendingTab)
      setPendingTab(null)
    }
  }

  const handleCancelClick = () => {
    setResetKey((k) => k + 1)
    setIsPersonalDirty(false)
    setIsShiftDirty(false)
  }

  const handleConfirmedSave = () => {
    setConfirmSaveOpen(false)
    const form = document.getElementById(activeFormId) as HTMLFormElement | null
    if (form && typeof form.requestSubmit === "function") {
      form.requestSubmit()
    }
  }

  const handleUpdate = async (data: CreateEmployeeInput) => {
    const res = await updateEmployeeMutation.mutateAsync({
      name: data.name,
      phoneNumber: data.phoneNumber,
      email: data.email,
      departmentId: data.departmentId,
      designationId: data.designationId,
      roleId: data.roleId,
      managerId: data.managerId,
      image: data.image,
    })
    setIsPersonalDirty(false)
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
      <div className="flex min-h-0 flex-1 flex-col space-y-6 overflow-y-auto p-6">
        {employeeQuery.isLoading ? (
          <div className="w-full space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : employeeQuery.isError || !employeeQuery.data ? (
          <div className="flex max-w-md flex-col gap-4 rounded-card bg-surface p-6">
            <Typography as="p" variant="body-14" color="text-muted">
              {t("employee.edit.notFound")}
            </Typography>
            <Button variant="secondary" onClick={handleBack}>
              {t("common.actions.back")}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    className="h-9 w-9 shrink-0 p-0 text-text-muted hover:text-text"
                    aria-label={t("common.actions.back")}
                    data-testid="edit-employee-back"
                  >
                    <Icon name="CaretLeft" size="md" color="text-muted" />
                  </Button>
                  <Typography as="h1" variant="heading-20" color="text">
                    {employeeQuery.data.name}
                  </Typography>
                </div>
                <Typography
                  as="p"
                  variant="body-14"
                  color="text-muted"
                  className="pl-12"
                >
                  {activeTab === "shift"
                    ? t("employee.schedule.editWeeklyDescription")
                    : t("employee.edit.description")}
                </Typography>
              </div>

              <div className="flex w-full shrink-0 items-center justify-end gap-3 sm:w-auto">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleCancelClick}
                  disabled={!isCurrentTabDirty || isSubmitting}
                  data-testid="edit-employee-cancel"
                  className="flex-1 sm:flex-initial"
                >
                  {t("common.actions.cancel")}
                </Button>
                <Button
                  type="button"
                  onClick={() => setConfirmSaveOpen(true)}
                  variant="primary"
                  loading={isSubmitting}
                  disabled={!isCurrentTabDirty || isSubmitting}
                  data-testid="edit-employee-save"
                  className="flex-1 sm:flex-initial"
                >
                  {t("common.actions.save")}
                </Button>
              </div>
            </div>

            <Tabs
              value={activeTab}
              onValueChange={handleTabChange}
              variant="line"
            >
              <Tabs.List aria-label={t("employee.edit.title")}>
                <Tabs.Tab value="personal">
                  {t("employee.detail.personalInfo")}
                </Tabs.Tab>
                <Tabs.Tab value="shift">
                  {t("employee.schedule.shiftTab")}
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="personal" className="pt-4">
                <EmployeeForm
                  key={`personal-${resetKey}`}
                  formId="employee-personal-form"
                  hideHeader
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
                    managerId: employeeQuery.data.managerId ?? undefined,
                    image: employeeQuery.data.image ?? null,
                  }}
                  onSubmit={handleUpdate}
                  onBack={handleBack}
                  isSubmitting={updateEmployeeMutation.isPending}
                  onDirtyChange={setIsPersonalDirty}
                />
              </Tabs.Panel>

              <Tabs.Panel value="shift" className="pt-4">
                <EmployeeShiftEditForm
                  key={`shift-${resetKey}`}
                  formId="employee-shift-form"
                  employeeId={id}
                  onBack={handleBack}
                  updateMutation={updateWeeklyScheduleMutation}
                  onDirtyChange={setIsShiftDirty}
                />
              </Tabs.Panel>
            </Tabs>

            <Modal open={confirmSaveOpen} onOpenChange={setConfirmSaveOpen}>
              <Modal.Backdrop />
              <Modal.Content className="max-w-md">
                <Modal.Header>
                  <Modal.Title>
                    {t("employee.schedule.confirmSaveTitle")}
                  </Modal.Title>
                  <Modal.Description>
                    {t("employee.schedule.confirmSaveDescription")}
                  </Modal.Description>
                  <Modal.CloseButton />
                </Modal.Header>
                <Modal.Footer className="flex flex-col-reverse items-center justify-end gap-2 pt-4 sm:flex-row">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConfirmSaveOpen(false)}
                    disabled={isSubmitting}
                    className="w-full sm:w-auto"
                  >
                    {t("common.actions.cancel")}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                    onClick={handleConfirmedSave}
                    className="w-full sm:w-auto"
                  >
                    {t("common.actions.save")}
                  </Button>
                </Modal.Footer>
              </Modal.Content>
            </Modal>

            <Modal open={unsavedModalOpen} onOpenChange={setUnsavedModalOpen}>
              <Modal.Backdrop />
              <Modal.Content className="max-w-md">
                <Modal.Header>
                  <Modal.Title>
                    {t("employee.schedule.unsavedChangesTitle")}
                  </Modal.Title>
                  <Modal.Description>
                    {t("employee.schedule.unsavedChangesDescription")}
                  </Modal.Description>
                  <Modal.CloseButton />
                </Modal.Header>
                <Modal.Footer className="flex flex-col-reverse items-center justify-end gap-2 pt-4 sm:flex-row">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={handleDiscardAndSwitch}
                    className="w-full sm:w-auto"
                  >
                    {t("common.actions.discard")}
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                      setUnsavedModalOpen(false)
                      setConfirmSaveOpen(true)
                    }}
                    className="w-full sm:w-auto"
                  >
                    {t("common.actions.save")}
                  </Button>
                </Modal.Footer>
              </Modal.Content>
            </Modal>
          </>
        )}
      </div>
    </HasPermission>
  )
}

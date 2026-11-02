"use client"

import type {
  CreateDepartmentInput,
  DepartmentSummaryResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import * as React from "react"
import {
  DepartmentListView,
  useAddDepartmentMutation,
  useArchiveDepartmentMutation,
  useDepartmentMembersQuery,
  useDepartmentsQuery,
  useTransferMembersMutation,
  useUpdateDepartmentMutation,
  type DepartmentStatusTab,
} from "../../features/departments"

export function DepartmentPageContent() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusTab, setStatusTab] =
    React.useState<DepartmentStatusTab>("active")
  const [page, setPage] = React.useState(1)
  const [selectedForTransfer, setSelectedForTransfer] =
    React.useState<DepartmentSummaryResponse | null>(null)

  // API Queries & Mutations
  const { data: departments = [], isLoading } = useDepartmentsQuery({
    includeArchived: true,
  })

  const { data: membersForTransfer = [] } = useDepartmentMembersQuery(
    selectedForTransfer?.slug ?? selectedForTransfer?.id ?? "",
    Boolean(selectedForTransfer)
  )

  const addMutation = useAddDepartmentMutation()
  const updateMutation = useUpdateDepartmentMutation()
  const archiveMutation = useArchiveDepartmentMutation()
  const transferMutation = useTransferMembersMutation()

  const handleCreate = async (data: CreateDepartmentInput) => {
    await addMutation.mutateAsync(data)
  }

  const handleUpdate = async (id: string, data: UpdateDepartmentInput) => {
    await updateMutation.mutateAsync({ id, input: data })
  }

  const handleArchive = async (id: string, remark: string) => {
    await archiveMutation.mutateAsync({ id, input: { remark } })
  }

  const handleTransfer = async (
    targetDepartmentId: string,
    userIds: string[]
  ) => {
    await transferMutation.mutateAsync({ targetDepartmentId, userIds })
    setSelectedForTransfer(null)
  }

  return (
    <main className="min-h-screen bg-bg">
      <DepartmentListView
        departments={departments}
        isLoading={isLoading}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusTab={statusTab}
        onStatusTabChange={(tab) => {
          setStatusTab(tab)
          setPage(1)
        }}
        page={page}
        pageSize={10}
        onPageChange={setPage}
        onCreateDepartment={handleCreate}
        onUpdateDepartment={handleUpdate}
        onArchiveDepartment={handleArchive}
        onTransferMembers={handleTransfer}
        membersForTransfer={membersForTransfer}
        onSelectDepartmentForTransfer={setSelectedForTransfer}
        isCreating={addMutation.isPending}
        isUpdating={updateMutation.isPending}
        isArchiving={archiveMutation.isPending}
        isTransferring={transferMutation.isPending}
      />
    </main>
  )
}

import type {
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import * as React from "react"
import { ArchiveDepartmentDialog } from "./archive-department-dialog"
import { CreateDepartmentModal } from "./create-department-modal"
import { DepartmentHeader } from "./department-header"
import { DepartmentPagination } from "./department-pagination"
import {
  DepartmentStatusTabs,
  type DepartmentStatusTab,
} from "./department-status-tabs"
import { DepartmentTable } from "./department-table"
import { EditDepartmentModal } from "./edit-department-modal"
import { TransferMembersModal } from "./transfer-members-modal"

export interface DepartmentListViewProps {
  departments: DepartmentSummaryResponse[]
  isLoading?: boolean
  searchQuery: string
  onSearchChange: (search: string) => void
  statusTab: DepartmentStatusTab
  onStatusTabChange: (tab: DepartmentStatusTab) => void
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onCreateDepartment: (data: CreateDepartmentInput) => Promise<void> | void
  onUpdateDepartment: (
    id: string,
    data: UpdateDepartmentInput
  ) => Promise<void> | void
  onArchiveDepartment: (id: string, remark: string) => Promise<void> | void
  onTransferMembers?: (
    targetDepartmentId: string,
    userIds: string[]
  ) => Promise<void> | void
  membersForTransfer?: DepartmentMemberResponse[]
  onSelectDepartmentForTransfer?: (
    department: DepartmentSummaryResponse
  ) => void
  isCreating?: boolean
  isUpdating?: boolean
  isArchiving?: boolean
  isTransferring?: boolean
}

export function DepartmentListView({
  departments,
  isLoading = false,
  searchQuery,
  onSearchChange,
  statusTab,
  onStatusTabChange,
  page,
  pageSize,
  onPageChange,
  onCreateDepartment,
  onUpdateDepartment,
  onArchiveDepartment,
  onTransferMembers,
  membersForTransfer = [],
  onSelectDepartmentForTransfer,
  isCreating = false,
  isUpdating = false,
  isArchiving = false,
  isTransferring = false,
}: DepartmentListViewProps) {
  // Modal states
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [editingDepartment, setEditingDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)
  const [archivingDepartment, setArchivingDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)
  const [transferDepartment, setTransferDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)

  // Filter departments by active status tab and search query
  const filteredDepartments = React.useMemo(() => {
    return departments.filter((dept) => {
      const isArchived = Boolean(dept.archivedAt)
      if (statusTab === "active" && isArchived) return false
      if (statusTab === "archived" && !isArchived) return false

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase()
        const matchesName = dept.name.toLowerCase().includes(query)
        const matchesCode = dept.code.toLowerCase().includes(query)
        const matchesSlug = dept.slug.toLowerCase().includes(query)
        const matchesLead = dept.lead?.name.toLowerCase().includes(query)
        return matchesName || matchesCode || matchesSlug || matchesLead
      }

      return true
    })
  }, [departments, statusTab, searchQuery])

  // Compute counts
  const activeCount = React.useMemo(
    () => departments.filter((d) => !d.archivedAt).length,
    [departments]
  )
  const archivedCount = React.useMemo(
    () => departments.filter((d) => Boolean(d.archivedAt)).length,
    [departments]
  )

  // Paginate filtered results
  const paginatedDepartments = React.useMemo(() => {
    const startIndex = (page - 1) * pageSize
    return filteredDepartments.slice(startIndex, startIndex + pageSize)
  }, [filteredDepartments, page, pageSize])

  const handleOpenTransfer = (department: DepartmentSummaryResponse) => {
    setTransferDepartment(department)
    onSelectDepartmentForTransfer?.(department)
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-7xl mx-auto py-6 px-4 sm:px-6">
      {/* Page Header */}
      <DepartmentHeader
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onAddClick={() => setIsCreateOpen(true)}
        totalCount={filteredDepartments.length}
      />

      {/* Filter Tabs Bar */}
      <div className="flex items-center justify-between border-b border-border pb-3">
        <DepartmentStatusTabs
          value={statusTab}
          onValueChange={onStatusTabChange}
          activeCount={activeCount}
          archivedCount={archivedCount}
        />
      </div>

      {/* Table & Pagination Container */}
      <div className="flex flex-col gap-3">
        <DepartmentTable
          departments={paginatedDepartments}
          isLoading={isLoading}
          onEdit={(dept) => setEditingDepartment(dept)}
          onArchive={(dept) => setArchivingDepartment(dept)}
          onTransferMembers={handleOpenTransfer}
        />

        <DepartmentPagination
          page={page}
          pageSize={pageSize}
          totalItems={filteredDepartments.length}
          onPageChange={onPageChange}
        />
      </div>

      {/* Modals */}
      <CreateDepartmentModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={async (data) => {
          await onCreateDepartment(data)
          setIsCreateOpen(false)
        }}
        isSubmitting={isCreating}
      />

      <EditDepartmentModal
        open={Boolean(editingDepartment)}
        onOpenChange={(open) => !open && setEditingDepartment(null)}
        department={editingDepartment}
        onSubmit={async (id, data) => {
          await onUpdateDepartment(id, data)
          setEditingDepartment(null)
        }}
        isSubmitting={isUpdating}
      />

      <ArchiveDepartmentDialog
        open={Boolean(archivingDepartment)}
        onOpenChange={(open) => !open && setArchivingDepartment(null)}
        department={archivingDepartment}
        onConfirm={async (id, remark) => {
          await onArchiveDepartment(id, remark)
          setArchivingDepartment(null)
        }}
        onTransferClick={(dept) => {
          setArchivingDepartment(null)
          handleOpenTransfer(dept)
        }}
        isArchiving={isArchiving}
      />

      {onTransferMembers && (
        <TransferMembersModal
          open={Boolean(transferDepartment)}
          onOpenChange={(open) => !open && setTransferDepartment(null)}
          sourceDepartment={transferDepartment}
          availableDepartments={departments}
          members={membersForTransfer}
          onTransfer={async (targetId, userIds) => {
            await onTransferMembers(targetId, userIds)
            setTransferDepartment(null)
          }}
          isTransferring={isTransferring}
        />
      )}
    </div>
  )
}

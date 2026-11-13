"use client"

import type {
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { useT } from "@krew/locals/client"
import type { DataTableLoadMore } from "@krew/ui/components/data-table"
import { Search } from "@krew/ui/components/search"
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
  mobileDepartments?: DepartmentSummaryResponse[]
  allDepartments?: DepartmentSummaryResponse[]
  isLoading?: boolean
  searchQuery: string
  onSearchChange: (search: string) => void
  statusTab: DepartmentStatusTab
  onStatusTabChange: (tab: DepartmentStatusTab) => void
  page: number
  pageSize?: number
  totalCount?: number
  onPageChange: (page: number) => void
  loadMore?: DataTableLoadMore
  onCreateDepartment: (data: CreateDepartmentInput) => Promise<void> | void
  onUpdateDepartment: (
    id: string,
    data: UpdateDepartmentInput
  ) => Promise<void> | void
  onArchiveDepartment: (id: string, remark: string) => Promise<void> | void
  onUnarchiveDepartment?: (id: string) => Promise<void> | void
  onTransferMembers?: (
    targetDepartmentId: string,
    userIds: string[]
  ) => Promise<void> | void
  membersForTransfer?: DepartmentMemberResponse[]
  onSelectDepartmentForTransfer?: (
    department: DepartmentSummaryResponse
  ) => void
  onRowClick?: (department: DepartmentSummaryResponse) => void
  isCreating?: boolean
  isUpdating?: boolean
  isArchiving?: boolean
  isTransferring?: boolean
}

export function DepartmentListView({
  departments,
  mobileDepartments,
  allDepartments,
  isLoading = false,
  searchQuery,
  onSearchChange,
  statusTab,
  onStatusTabChange,
  page,
  pageSize = DEFAULT_PAGE_SIZE,
  totalCount,
  onPageChange,
  loadMore,
  onCreateDepartment,
  onUpdateDepartment,
  onArchiveDepartment,
  onUnarchiveDepartment,
  onTransferMembers,
  membersForTransfer = [],
  onSelectDepartmentForTransfer,
  onRowClick,
  isCreating = false,
  isUpdating = false,
  isArchiving = false,
  isTransferring = false,
}: DepartmentListViewProps) {
  const { t } = useT()
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [editingDepartment, setEditingDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)
  const [archivingDepartment, setArchivingDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)
  const [transferDepartment, setTransferDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)

  const effectiveTotal = totalCount ?? departments.length

  const handleOpenTransfer = (department: DepartmentSummaryResponse) => {
    setTransferDepartment(department)
    onSelectDepartmentForTransfer?.(department)
  }

  return (
    <div className="flex bg-surface flex-col gap-6 w-full max-w-7xl mx-auto py-6 px-4 sm:px-6">
      <DepartmentHeader onAddClick={() => setIsCreateOpen(true)} />

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="w-fit">
          <DepartmentStatusTabs
            value={statusTab}
            onValueChange={onStatusTabChange}
            variant="switcher"
          />
        </div>
        <Search
          placeholder={t("department.searchPlaceholder")}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          onClear={() => onSearchChange("")}
          clearLabel={t("department.actions.clearSearch")}
          wrapperClassName="md:w-96"
        />
      </div>

      <div className="flex flex-col gap-4">
        <DepartmentTable
          departments={departments}
          mobileDepartments={mobileDepartments}
          isLoading={isLoading}
          onEdit={(dept) => setEditingDepartment(dept)}
          onArchive={(dept) => setArchivingDepartment(dept)}
          onUnarchive={(dept) => onUnarchiveDepartment?.(dept.id)}
          onTransferMembers={handleOpenTransfer}
          onRowClick={onRowClick}
          loadMore={loadMore}
        />

        {/* Hide pagination on mobile since cards use infinite scroll */}
        <div className="max-sm:hidden w-full">
          <DepartmentPagination
            page={page}
            pageSize={pageSize}
            totalItems={effectiveTotal}
            onPageChange={onPageChange}
          />
        </div>
      </div>

      <CreateDepartmentModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={onCreateDepartment}
        isSubmitting={isCreating}
      />

      <EditDepartmentModal
        open={Boolean(editingDepartment)}
        onOpenChange={(open) => !open && setEditingDepartment(null)}
        department={editingDepartment}
        onSubmit={onUpdateDepartment}
        isSubmitting={isUpdating}
      />

      <ArchiveDepartmentDialog
        open={Boolean(archivingDepartment)}
        onOpenChange={(open) => !open && setArchivingDepartment(null)}
        department={archivingDepartment}
        onConfirm={onArchiveDepartment}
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
          availableDepartments={allDepartments ?? departments}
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

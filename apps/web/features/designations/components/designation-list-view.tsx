"use client"

import type {
  ArchiveDesignationInput,
  CreateDesignationInput,
  DesignationSummaryResponse,
  UpdateDesignationInput,
} from "@krew/contracts-designation"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import type { DataTableLoadMore } from "@krew/ui/components/data-table"
import * as React from "react"
import { ArchiveDesignationDialog } from "./archive-designation-dialog"
import { CreateDesignationModal } from "./create-designation-modal"
import { DesignationHeader } from "./designation-header"
import { DesignationPagination } from "./designation-pagination"
import {
  DesignationStatusTabs,
  type DesignationStatusTab,
} from "./designation-status-tabs"
import { DesignationTable } from "./designation-table"
import { EditDesignationModal } from "./edit-designation-modal"
import { TransferMembersModal } from "./transfer-members-modal"

export interface DesignationListViewProps {
  designations: DesignationSummaryResponse[]
  mobileDesignations?: DesignationSummaryResponse[]
  allDesignations?: DesignationSummaryResponse[]
  isLoading?: boolean
  searchQuery: string
  onSearchChange: (search: string) => void
  statusTab: DesignationStatusTab
  onStatusTabChange: (tab: DesignationStatusTab) => void
  page: number
  pageSize?: number
  totalCount?: number
  onPageChange: (page: number) => void
  loadMore?: DataTableLoadMore
  onCreateDesignation: (data: CreateDesignationInput) => Promise<void> | void
  onUpdateDesignation: (
    id: string,
    data: UpdateDesignationInput
  ) => Promise<void> | void
  onArchiveDesignation: (
    id: string,
    input: ArchiveDesignationInput
  ) => Promise<void> | void
  onUnarchiveDesignation?: (id: string) => Promise<void> | void
  onTransferMembers?: (
    targetDesignationId: string,
    userIds: string[]
  ) => Promise<void> | void
  isCreating?: boolean
  isUpdating?: boolean
  isArchiving?: boolean
  isTransferring?: boolean
}

export function DesignationListView({
  designations,
  mobileDesignations,
  allDesignations,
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
  onCreateDesignation,
  onUpdateDesignation,
  onArchiveDesignation,
  onUnarchiveDesignation,
  onTransferMembers,
  isCreating = false,
  isUpdating = false,
  isArchiving = false,
  isTransferring = false,
}: DesignationListViewProps) {
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [editingDesignation, setEditingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)
  const [archivingDesignation, setArchivingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)
  const [transferDesignation, setTransferDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)

  const effectiveTotal = totalCount ?? designations.length

  const handleOpenTransfer = (designation: DesignationSummaryResponse) => {
    setTransferDesignation(designation)
  }

  return (
    <div className="flex bg-surface flex-col gap-6 w-full max-w-7xl mx-auto py-6 px-4 sm:px-6">
      <DesignationHeader
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onAddClick={() => setIsCreateOpen(true)}
      />

      <div className="w-fit">
        <DesignationStatusTabs
          value={statusTab}
          onValueChange={onStatusTabChange}
          variant="switcher"
        />
      </div>

      <div className="flex flex-col gap-4">
        <DesignationTable
          designations={designations}
          mobileDesignations={mobileDesignations}
          isLoading={isLoading}
          onEdit={(desig) => setEditingDesignation(desig)}
          onArchive={(desig) => setArchivingDesignation(desig)}
          onUnarchive={(desig) => onUnarchiveDesignation?.(desig.id)}
          onTransferMembers={handleOpenTransfer}
          loadMore={loadMore}
        />

        {/* Hide pagination on mobile since cards use infinite scroll */}
        <div className="max-sm:hidden w-full">
          <DesignationPagination
            page={page}
            pageSize={pageSize}
            totalItems={effectiveTotal}
            onPageChange={onPageChange}
          />
        </div>
      </div>

      <CreateDesignationModal
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        onSubmit={onCreateDesignation}
        isSubmitting={isCreating}
      />

      <EditDesignationModal
        open={Boolean(editingDesignation)}
        onOpenChange={(open) => !open && setEditingDesignation(null)}
        designation={editingDesignation}
        onSubmit={onUpdateDesignation}
        isSubmitting={isUpdating}
      />

      <ArchiveDesignationDialog
        open={Boolean(archivingDesignation)}
        onOpenChange={(open) => !open && setArchivingDesignation(null)}
        designation={archivingDesignation}
        availableDesignations={allDesignations ?? designations}
        onConfirm={onArchiveDesignation}
        onTransferClick={(desig) => {
          setArchivingDesignation(null)
          handleOpenTransfer(desig)
        }}
        isArchiving={isArchiving}
      />

      {onTransferMembers && (
        <TransferMembersModal
          open={Boolean(transferDesignation)}
          onOpenChange={(open) => !open && setTransferDesignation(null)}
          sourceDesignation={transferDesignation}
          availableDesignations={allDesignations ?? designations}
          onTransfer={async (targetId, userIds) => {
            await onTransferMembers(targetId, userIds)
            setTransferDesignation(null)
          }}
          isTransferring={isTransferring}
        />
      )}
    </div>
  )
}

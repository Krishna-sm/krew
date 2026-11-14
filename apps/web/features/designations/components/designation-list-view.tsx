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
import { DeleteDesignationDialog } from "./delete-designation-dialog"
import { DesignationFilters } from "./designation-filters"
import { DesignationHeader } from "./designation-header"
import { DesignationPagination } from "./designation-pagination"
import {
  DesignationStatusTabs,
  type DesignationStatusTab,
} from "./designation-status-tabs"
import { DesignationTable } from "./designation-table"
import { EditDesignationModal } from "./edit-designation-modal"

export interface DesignationListViewProps {
  designations: DesignationSummaryResponse[]
  mobileDesignations?: DesignationSummaryResponse[]
  allDesignations?: DesignationSummaryResponse[]
  isLoading?: boolean
  searchQuery: string
  onSearchChange: (search: string) => void
  statusTab: DesignationStatusTab
  onStatusTabChange: (tab: DesignationStatusTab) => void
  onClearFilters?: () => void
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
  onDeleteDesignation?: (id: string) => Promise<void> | void
  onUnarchiveDesignation?: (id: string) => Promise<void> | void
  onTransferMembers?: (
    targetDesignationId: string,
    userIds: string[]
  ) => Promise<void> | void
  isCreating?: boolean
  isUpdating?: boolean
  isArchiving?: boolean
  isDeleting?: boolean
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
  onClearFilters,
  page,
  pageSize = DEFAULT_PAGE_SIZE,
  totalCount,
  onPageChange,
  loadMore,
  onCreateDesignation,
  onUpdateDesignation,
  onArchiveDesignation,
  onDeleteDesignation,
  onUnarchiveDesignation,
  isCreating = false,
  isUpdating = false,
  isArchiving = false,
  isDeleting = false,
}: DesignationListViewProps) {
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [editingDesignation, setEditingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)
  const [archivingDesignation, setArchivingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)
  const [deletingDesignation, setDeletingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)

  const effectiveTotal = totalCount ?? designations.length

  const handleOpenTransfer = (designation: DesignationSummaryResponse) => {
    setArchivingDesignation(designation)
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 bg-surface px-4 py-6 sm:px-6">
      <DesignationHeader onAddClick={() => setIsCreateOpen(true)} />

      <DesignationFilters
        search={searchQuery}
        onSearchChange={onSearchChange}
        status={statusTab}
        onStatusChange={onStatusTabChange}
        onClearFilters={
          onClearFilters ??
          (() => {
            onSearchChange("")
            onStatusTabChange("active")
          })
        }
      />

      <div className="flex flex-col gap-4">
        <DesignationTable
          designations={designations}
          mobileDesignations={mobileDesignations}
          isLoading={isLoading}
          onEdit={(desig) => setEditingDesignation(desig)}
          onArchive={(desig) => setArchivingDesignation(desig)}
          onDelete={(desig) => setDeletingDesignation(desig)}
          onUnarchive={(desig) => onUnarchiveDesignation?.(desig.id)}
          onTransferMembers={handleOpenTransfer}
          loadMore={loadMore}
        />

        <div className="w-full max-sm:hidden">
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
        isArchiving={isArchiving}
      />

      <DeleteDesignationDialog
        open={Boolean(deletingDesignation)}
        onOpenChange={(open) => !open && setDeletingDesignation(null)}
        designation={deletingDesignation}
        onConfirm={onDeleteDesignation ? onDeleteDesignation : () => {}}
        onTransferClick={(desig) => {
          setDeletingDesignation(null)
          handleOpenTransfer(desig)
        }}
        isDeleting={isDeleting}
      />
    </div>
  )
}

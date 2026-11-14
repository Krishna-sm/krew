"use client"

import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"

import { useDepartmentsFeature } from "../hooks"
import { DepartmentListView } from "./department-list-view"

function DepartmentPageInner() {
  const feature = useDepartmentsFeature()

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <DepartmentListView
        departments={feature.desktopDepartments}
        mobileDepartments={feature.mobileDepartments}
        allDepartments={feature.departments}
        isLoading={feature.isLoading}
        searchQuery={feature.searchQuery}
        onSearchChange={feature.setSearchQuery}
        statusTab={feature.statusTab}
        onStatusTabChange={feature.setStatusTab}
        onClearFilters={feature.onClearFilters}
        page={feature.page}
        pageSize={feature.pageSize}
        totalCount={feature.totalCount}
        onPageChange={feature.setPage}
        loadMore={{
          onLoadMore: feature.handleLoadMoreMobile,
          hasMore: feature.hasMoreMobile,
          loading: feature.isFetching,
        }}
        onCreateDepartment={feature.onCreateDepartment}
        onUpdateDepartment={feature.onUpdateDepartment}
        onArchiveDepartment={feature.onArchiveDepartment}
        onDeleteDepartment={feature.onDeleteDepartment}
        onUnarchiveDepartment={feature.onUnarchiveDepartment}
        onTransferMembers={feature.onTransferMembers}
        onRowClick={feature.onRowClick}
        membersForTransfer={feature.membersForTransfer}
        isCreating={feature.isCreating}
        isUpdating={feature.isUpdating}
        isArchiving={feature.isArchiving}
        isDeleting={feature.isDeleting}
        isTransferring={feature.isTransferring}
      />
    </div>
  )
}

export function DepartmentPageContent() {
  return (
    <LocalsProvider>
      <React.Suspense fallback={null}>
        <DepartmentPageInner />
      </React.Suspense>
    </LocalsProvider>
  )
}

"use client"

import {
  DepartmentListView,
  useDepartmentsFeature,
} from "@/features/departments"

export function DepartmentPageContent() {
  const feature = useDepartmentsFeature()

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      <DepartmentListView
        departments={feature.desktopDepartments}
        allDepartments={feature.departments}
        isLoading={feature.isLoading}
        searchQuery={feature.searchQuery}
        onSearchChange={feature.setSearchQuery}
        statusTab={feature.statusTab}
        onStatusTabChange={feature.setStatusTab}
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
        onUnarchiveDepartment={feature.onUnarchiveDepartment}
        onTransferMembers={feature.onTransferMembers}
        membersForTransfer={feature.membersForTransfer}
        isCreating={feature.isCreating}
        isUpdating={feature.isUpdating}
        isArchiving={feature.isArchiving}
        isTransferring={feature.isTransferring}
      />
    </div>
  )
}

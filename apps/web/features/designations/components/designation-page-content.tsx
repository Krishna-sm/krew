"use client"

import { LocalsProvider } from "@krew/locals/client"
import * as React from "react"
import { useDesignationsFeature } from "../hooks"
import { DesignationListView } from "./designation-list-view"

function DesignationPageInner() {
  const feature = useDesignationsFeature()

  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      <DesignationListView
        designations={feature.desktopDesignations}
        mobileDesignations={feature.mobileDesignations}
        allDesignations={feature.designations}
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
        onCreateDesignation={feature.onCreateDesignation}
        onUpdateDesignation={feature.onUpdateDesignation}
        onArchiveDesignation={feature.onArchiveDesignation}
        onUnarchiveDesignation={feature.onUnarchiveDesignation}
        onTransferMembers={feature.onTransferMembers}
        isCreating={feature.isCreating}
        isUpdating={feature.isUpdating}
        isArchiving={feature.isArchiving}
        isTransferring={feature.isTransferring}
      />
    </div>
  )
}

export function DesignationPageContent() {
  return (
    <LocalsProvider>
      <React.Suspense fallback={null}>
        <DesignationPageInner />
      </React.Suspense>
    </LocalsProvider>
  )
}

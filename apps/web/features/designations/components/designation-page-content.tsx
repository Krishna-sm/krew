"use client"

import { LocalsProvider, useT } from "@krew/locals/client"
import { EmptyState } from "@krew/ui/components/empty-state"
import { Skeleton } from "@krew/ui/components/skeleton"
import { useParams, useRouter } from "next/navigation"
import * as React from "react"

import { useDepartmentBySlugQuery } from "@/features/departments/api/department-queries"

import { useDesignationsFeature } from "../hooks"
import { DesignationListView } from "./designation-list-view"

export interface DesignationPageContentProps {
  departmentSlug?: string
}

function DesignationPageInner({ departmentSlug }: DesignationPageContentProps) {
  const params = useParams<{ slug?: string }>()
  const slug = departmentSlug ?? params?.slug
  const { t } = useT()
  const router = useRouter()

  const {
    data: department,
    isLoading: isDepartmentLoading,
    isError: isDepartmentError,
  } = useDepartmentBySlugQuery(slug ?? "", Boolean(slug))

  const feature = useDesignationsFeature({
    departmentId: department?.id,
  })

  if (slug && isDepartmentLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-6">
        <Skeleton
          variant="rectangular"
          className="h-64 w-full max-w-2xl rounded-card"
        />
      </div>
    )
  }

  if (slug && (isDepartmentError || !department)) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-6">
        <EmptyState
          variant="transparent"
          media="not-found"
          title={t("department.notFound.title")}
          description={t("department.notFound.description")}
          action={{
            children: t("department.notFound.back"),
            onClick: () => router.push("/departments"),
            testID: "back-to-departments-btn",
          }}
          testID="department-not-found-state"
        />
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <DesignationListView
        designations={feature.desktopDesignations}
        mobileDesignations={feature.mobileDesignations}
        allDesignations={feature.designations}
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
        onCreateDesignation={feature.onCreateDesignation}
        onUpdateDesignation={feature.onUpdateDesignation}
        onArchiveDesignation={feature.onArchiveDesignation}
        onDeleteDesignation={feature.onDeleteDesignation}
        onUnarchiveDesignation={feature.onUnarchiveDesignation}
        onTransferMembers={feature.onTransferMembers}
        isCreating={feature.isCreating}
        isUpdating={feature.isUpdating}
        isArchiving={feature.isArchiving}
        isDeleting={feature.isDeleting}
        isTransferring={feature.isTransferring}
      />
    </div>
  )
}

export function DesignationPageContent(props: DesignationPageContentProps) {
  return (
    <LocalsProvider>
      <React.Suspense fallback={null}>
        <DesignationPageInner {...props} />
      </React.Suspense>
    </LocalsProvider>
  )
}

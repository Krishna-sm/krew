"use client"

import type {
  ArchiveDesignationInput,
  CreateDesignationInput,
  DesignationSummaryResponse,
  UpdateDesignationInput,
} from "@krew/contracts-designation"
import { isAbortError } from "@krew/infra/api-error"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui/components/toast"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import * as React from "react"

import {
  useAddDesignationMutation,
  useArchiveDesignationMutation,
  useDeleteDesignationMutation,
  useDesignationsQuery,
  useTransferMembersMutation,
  useUnarchiveDesignationMutation,
  useUpdateDesignationMutation,
} from "../api/designation-queries"
import type { DesignationStatusTab } from "../components/designation-status-tabs"

export interface UseDesignationsFeatureOptions {
  debounceMs?: number
  departmentId?: string
}

export function useDesignationsFeature(
  options: UseDesignationsFeatureOptions = {}
) {
  const { debounceMs = 300, departmentId } = options
  const pageSize = DEFAULT_PAGE_SIZE
  const { t } = useT()

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [searchQuery, setSearchQuery] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim())
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [searchQuery, debounceMs])

  const [statusTab, setStatusTabState] =
    React.useState<DesignationStatusTab>("active")

  const [mobilePage, setMobilePage] = React.useState(1)

  const pageParam = Number(searchParams.get("page"))
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1

  const updateUrlPage = React.useCallback(
    (newPage: number) => {
      const params = new URLSearchParams(searchParams.toString())
      if (newPage <= 1) {
        params.delete("page")
      } else {
        params.set("page", String(newPage))
      }
      const qs = params.toString()
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [router, pathname, searchParams]
  )

  const handleSearchChange = React.useCallback(
    (newSearch: string) => {
      setSearchQuery(newSearch)
      setMobilePage(1)
      if (page > 1) {
        updateUrlPage(1)
      }
    },
    [page, updateUrlPage, setMobilePage]
  )

  const handleStatusTabChange = React.useCallback(
    (newTab: DesignationStatusTab) => {
      setStatusTabState(newTab)
      setMobilePage(1)
      if (page > 1) {
        updateUrlPage(1)
      }
    },
    [page, updateUrlPage, setMobilePage]
  )

  const {
    data: designations = [],
    isLoading,
    isFetching,
  } = useDesignationsQuery({
    departmentId,
    search: debouncedSearch || undefined,
    status: statusTab,
    includeArchived: true,
  })

  const mobileDesignations = React.useMemo(() => {
    return designations.slice(0, mobilePage * pageSize)
  }, [designations, mobilePage, pageSize])

  const hasMoreMobile = mobileDesignations.length < designations.length

  const handleLoadMoreMobile = React.useCallback(() => {
    if (hasMoreMobile && !isLoading) {
      setMobilePage((prev) => prev + 1)
    }
  }, [hasMoreMobile, isLoading, setMobilePage])

  const desktopDesignations = React.useMemo(() => {
    const startIndex = (page - 1) * pageSize
    return designations.slice(startIndex, startIndex + pageSize)
  }, [designations, page, pageSize])

  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [editingDesignation, setEditingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)
  const [archivingDesignation, setArchivingDesignation] =
    React.useState<DesignationSummaryResponse | null>(null)

  const addMutation = useAddDesignationMutation()
  const updateMutation = useUpdateDesignationMutation()
  const archiveMutation = useArchiveDesignationMutation()
  const unarchiveMutation = useUnarchiveDesignationMutation()
  const transferMutation = useTransferMembersMutation()
  const deleteMutation = useDeleteDesignationMutation()

  const handleCreate = async (data: CreateDesignationInput) => {
    try {
      await addMutation.mutateAsync({
        ...data,
        ...(departmentId ? { departmentId } : {}),
      })
      setIsCreateOpen(false)
      toast.success(t("designation.toast.created"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("designation.toast.createFailed"))
      }
      throw err
    }
  }

  const handleUpdate = async (id: string, data: UpdateDesignationInput) => {
    try {
      await updateMutation.mutateAsync({ id, input: data })
      setEditingDesignation(null)
      toast.success(t("designation.toast.updated"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("designation.toast.updateFailed"))
      }
      throw err
    }
  }

  const handleArchive = async (id: string, input: ArchiveDesignationInput) => {
    try {
      await archiveMutation.mutateAsync({ id, input })
      setArchivingDesignation(null)
      toast.success(t("designation.toast.archived"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("designation.toast.archiveFailed"))
      }
      throw err
    }
  }

  const handleUnarchive = async (id: string) => {
    try {
      await unarchiveMutation.mutateAsync(id)
      toast.success(t("designation.toast.unarchived"))
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const apiErr = err as { message?: string }
      toast.error(apiErr.message || t("designation.toast.unarchiveFailed"))
    }
  }

  const handleTransfer = async (
    targetDesignationId: string,
    userIds: string[]
  ) => {
    try {
      await transferMutation.mutateAsync({ targetDesignationId, userIds })
      toast.success(t("designation.toast.transferred"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("designation.toast.transferFailed"))
      }
      throw err
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
      toast.success(t("designation.toast.deleted"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("designation.toast.deleteFailed"))
      }
      throw err
    }
  }

  return {
    designations,
    desktopDesignations,
    mobileDesignations,
    totalCount: designations.length,
    isLoading,
    isFetching,
    searchQuery,
    setSearchQuery: handleSearchChange,
    statusTab,
    setStatusTab: handleStatusTabChange,
    onClearFilters: () => {
      handleSearchChange("")
      handleStatusTabChange("active")
    },

    page,
    pageSize,
    setPage: updateUrlPage,

    hasMoreMobile,
    handleLoadMoreMobile,

    isCreateOpen,
    setIsCreateOpen,
    editingDesignation,
    setEditingDesignation,
    archivingDesignation,
    setArchivingDesignation,

    onCreateDesignation: handleCreate,
    onUpdateDesignation: handleUpdate,
    onArchiveDesignation: handleArchive,
    onDeleteDesignation: handleDelete,
    onUnarchiveDesignation: handleUnarchive,
    onTransferMembers: handleTransfer,

    isCreating: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isArchiving: archiveMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isUnarchivePending: unarchiveMutation.isPending,
    isTransferring: transferMutation.isPending,
  }
}

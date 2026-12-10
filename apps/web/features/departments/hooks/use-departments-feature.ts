"use client"

import type {
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import { isAbortError } from "@krew/infra/api-error"
import { DEFAULT_PAGE_SIZE } from "@krew/infra/pagination"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui/components/toast"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import * as React from "react"

import {
  useAddDepartmentMutation,
  useArchiveDepartmentMutation,
  useDeleteDepartmentMutation,
  useDepartmentMembersQuery,
  useDepartmentsQuery,
  useTransferMembersMutation,
  useUnarchiveDepartmentMutation,
  useUpdateDepartmentMutation,
} from "../api/department-queries"
import type { DepartmentStatusTab } from "../components/department-status-tabs"

export interface UseDepartmentsFeatureOptions {
  debounceMs?: number
}

export function useDepartmentsFeature(
  options: UseDepartmentsFeatureOptions = {}
) {
  const { debounceMs = 300 } = options
  const pageSize = DEFAULT_PAGE_SIZE
  const { t } = useT()

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  // 1. Search state with debounce for backend query
  const [searchQuery, setSearchQuery] = React.useState("")
  const [debouncedSearch, setDebouncedSearch] = React.useState("")

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim())
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [searchQuery, debounceMs])

  // 2. Status tab filter
  const [statusTab, setStatusTabState] =
    React.useState<DepartmentStatusTab>("active")

  // 3. Mobile infinite scroll page
  const [mobilePage, setMobilePage] = React.useState(1)

  // 4. URL-managed pagination (?page=$)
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
    (newTab: DepartmentStatusTab) => {
      setStatusTabState(newTab)
      setMobilePage(1)
      if (page > 1) {
        updateUrlPage(1)
      }
    },
    [page, updateUrlPage, setMobilePage]
  )

  // 5. Backend data fetching with backend search & status
  const {
    data: departments = [],
    isLoading,
    isFetching,
  } = useDepartmentsQuery({
    search: debouncedSearch || undefined,
    status: statusTab,
    includeArchived: true,
  })

  const mobileDepartments = React.useMemo(() => {
    return departments.slice(0, mobilePage * pageSize)
  }, [departments, mobilePage, pageSize])

  const hasMoreMobile = mobileDepartments.length < departments.length

  const handleLoadMoreMobile = React.useCallback(() => {
    if (hasMoreMobile && !isLoading) {
      setMobilePage((prev) => prev + 1)
    }
  }, [hasMoreMobile, isLoading, setMobilePage])

  // 6. Desktop paginated departments
  const desktopDepartments = React.useMemo(() => {
    const startIndex = (page - 1) * pageSize
    return departments.slice(startIndex, startIndex + pageSize)
  }, [departments, page, pageSize])

  // 7. Modals and action dialog states
  const [isCreateOpen, setIsCreateOpen] = React.useState(false)
  const [editingDepartment, setEditingDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)
  const [archivingDepartment, setArchivingDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)
  const [transferDepartment, setTransferDepartment] =
    React.useState<DepartmentSummaryResponse | null>(null)

  // 8. Department members for transfer
  const { data: membersForTransfer = [], isLoading: isLoadingMembers } =
    useDepartmentMembersQuery(
      transferDepartment?.id ?? "",
      Boolean(transferDepartment)
    )

  // 9. Mutations
  const addMutation = useAddDepartmentMutation()
  const updateMutation = useUpdateDepartmentMutation()
  const archiveMutation = useArchiveDepartmentMutation()
  const unarchiveMutation = useUnarchiveDepartmentMutation()
  const transferMutation = useTransferMembersMutation()
  const deleteMutation = useDeleteDepartmentMutation()

  const handleCreate = async (data: CreateDepartmentInput) => {
    try {
      await addMutation.mutateAsync(data)
      setIsCreateOpen(false)
      toast.success(t("department.toast.created"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("department.toast.createFailed"))
      }
      throw err
    }
  }

  const handleUpdate = async (id: string, data: UpdateDepartmentInput) => {
    try {
      await updateMutation.mutateAsync({ id, input: data })
      setEditingDepartment(null)
      toast.success(t("department.toast.updated"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("department.toast.updateFailed"))
      }
      throw err
    }
  }

  const handleArchive = async (id: string, remark: string) => {
    try {
      await archiveMutation.mutateAsync({ id, input: { remark } })
      setArchivingDepartment(null)
      toast.success(t("department.toast.archived"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("department.toast.archiveFailed"))
      }
      throw err
    }
  }

  const handleUnarchive = async (id: string) => {
    try {
      await unarchiveMutation.mutateAsync(id)
      toast.success(t("department.toast.unarchived"))
    } catch (err: unknown) {
      if (isAbortError(err)) return
      const apiErr = err as { message?: string }
      toast.error(apiErr.message || t("department.toast.unarchiveFailed"))
    }
  }

  const handleTransfer = async (
    targetDepartmentId: string,
    userIds: string[]
  ) => {
    try {
      await transferMutation.mutateAsync({ targetDepartmentId, userIds })
      setTransferDepartment(null)
      toast.success(t("department.toast.transferred"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("department.toast.transferFailed"))
      }
      throw err
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id)
      toast.success(t("department.toast.deleted"))
    } catch (err: unknown) {
      if (!isAbortError(err)) {
        const apiErr = err as { message?: string }
        toast.error(apiErr.message || t("department.toast.deleteFailed"))
      }
      throw err
    }
  }

  return {
    // Data & Filters
    departments,
    desktopDepartments,
    mobileDepartments,
    totalCount: departments.length,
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

    // Desktop Pagination
    page,
    pageSize,
    setPage: updateUrlPage,

    // Mobile Pagination
    hasMoreMobile,
    handleLoadMoreMobile,

    // Modal & Dialog states
    isCreateOpen,
    setIsCreateOpen,
    editingDepartment,
    setEditingDepartment,
    archivingDepartment,
    setArchivingDepartment,
    transferDepartment,
    setTransferDepartment,
    membersForTransfer: membersForTransfer as DepartmentMemberResponse[],
    isLoadingMembers,

    // Actions
    onRowClick: (dept: DepartmentSummaryResponse) => {
      router.push(`/departments/${dept.slug}`)
    },
    onCreateDepartment: handleCreate,
    onUpdateDepartment: handleUpdate,
    onArchiveDepartment: handleArchive,
    onDeleteDepartment: handleDelete,
    onUnarchiveDepartment: handleUnarchive,
    onTransferMembers: handleTransfer,

    // Pending states
    isCreating: addMutation.isPending,
    isUpdating: updateMutation.isPending,
    isArchiving: archiveMutation.isPending,
    isDeleting: deleteMutation.isPending,
    isUnarchivePending: unarchiveMutation.isPending,
    isTransferring: transferMutation.isPending,
  }
}

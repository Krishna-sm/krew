import { router } from "expo-router"
import * as React from "react"

import { useDepartmentsQuery } from "@/features/departments"
import { useDesignationsQuery } from "@/features/designations/api/designation-queries"
import { useRolesQuery } from "@/features/roles"

import { useEmployeeQuery } from "../api/employee-queries"
import type { EmployeeDetailScreenProps, EmployeeResponse } from "../types"

export function useEmployeeDetail({
  employeeId,
  onBackPress,
  onEditPress,
  onArchivePress,
  onDeletePress,
  onRestorePress,
}: EmployeeDetailScreenProps) {
  const [editOpen, setEditOpen] = React.useState(false)
  const [archiveOpen, setArchiveOpen] = React.useState(false)
  const [deleteAlertOpen, setDeleteAlertOpen] = React.useState(false)
  const [restoreAlertOpen, setRestoreAlertOpen] = React.useState(false)

  const {
    data: employee,
    isLoading: isEmployeeLoading,
    isFetching,
    error,
    refetch,
  } = useEmployeeQuery(employeeId)

  const { data: departments = [] } = useDepartmentsQuery({
    includeArchived: true,
  })
  const { data: designations = [] } = useDesignationsQuery({
    includeArchived: true,
  })
  const { data: roles = [] } = useRolesQuery()

  const departmentId = employee?.departmentId
  const designationId = employee?.designationId
  const roleId = employee?.roleId
  const archivedAt = employee?.archivedAt

  const departmentName = React.useMemo(() => {
    if (!departmentId) return null
    return departments.find((d) => d.id === departmentId)?.name ?? null
  }, [departments, departmentId])

  const designationName = React.useMemo(() => {
    if (!designationId) return null
    return designations.find((d) => d.id === designationId)?.name ?? null
  }, [designations, designationId])

  const roleName = React.useMemo(() => {
    if (!roleId) return null
    return roles.find((r) => r.id === roleId)?.name ?? null
  }, [roles, roleId])

  const isArchived = Boolean(archivedAt)

  const handleBackPress = React.useCallback(() => {
    if (onBackPress) {
      onBackPress()
    } else {
      router.back()
    }
  }, [onBackPress])

  const handleEditPress = React.useCallback(
    (target: EmployeeResponse) => {
      if (onEditPress) {
        onEditPress(target)
      } else {
        setEditOpen(true)
      }
    },
    [onEditPress]
  )

  const handleArchivePress = React.useCallback(
    (target: EmployeeResponse) => {
      if (onArchivePress) {
        onArchivePress(target)
      } else {
        setArchiveOpen(true)
      }
    },
    [onArchivePress]
  )

  const handleDeletePress = React.useCallback(
    (target: EmployeeResponse) => {
      if (onDeletePress) {
        onDeletePress(target)
      } else {
        setDeleteAlertOpen(true)
      }
    },
    [onDeletePress]
  )

  const handleRestorePress = React.useCallback(
    (target: EmployeeResponse) => {
      if (onRestorePress) {
        onRestorePress(target)
      } else {
        setRestoreAlertOpen(true)
      }
    },
    [onRestorePress]
  )

  return {
    employee,
    departmentName,
    designationName,
    roleName,
    isArchived,
    editOpen,
    setEditOpen,
    archiveOpen,
    setArchiveOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    restoreAlertOpen,
    setRestoreAlertOpen,
    handleBackPress,
    handleEditPress,
    handleArchivePress,
    handleDeletePress,
    handleRestorePress,
    isLoading: isEmployeeLoading,
    isFetching,
    error,
    refetch,
  }
}

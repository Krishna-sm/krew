import { usePermissions } from "@/lib/access-control"
import { getErrorMessage } from "@krew/infra/api-error"
import { useT } from "@krew/locals/client"
import { toast } from "@krew/ui-native/components/toast"
import { router } from "expo-router"
import * as React from "react"
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  useRolesQuery,
  useUpdateRoleMutation,
} from "../api/role-queries"
import type {
  CreateRoleInput,
  RoleSummaryResponse,
  RolesScreenProps,
  UpdateRoleInput,
} from "../types"

export function useRolesScreen({
  onCreatePress,
  onRolePress,
  onRoleActionsPress,
  onEditPress,
  onDeletePress,
}: RolesScreenProps = {}) {
  const { t } = useT()
  const { hasPermission, isLoading: isPermissionsLoading } = usePermissions()
  const canEditRoles = hasPermission("roles", "edit")

  const {
    data: roles = [],
    isLoading: isRolesLoading,
    isFetching,
    error: rolesError,
    refetch,
  } = useRolesQuery()

  const createRoleMutation = useCreateRoleMutation()
  const updateRoleMutation = useUpdateRoleMutation()
  const deleteRoleMutation = useDeleteRoleMutation()

  const [search, setSearch] = React.useState("")
  const [searchOpen, setSearchOpen] = React.useState(false)

  const [selectedRole, setSelectedRole] =
    React.useState<RoleSummaryResponse | null>(null)
  const [createOpen, setCreateOpen] = React.useState(false)
  const [editOpen, setEditOpen] = React.useState(false)
  const [actionSheetOpen, setActionSheetOpen] = React.useState(false)
  const [deleteAlertOpen, setDeleteAlertOpen] = React.useState(false)

  const handleCloseSearch = React.useCallback(() => {
    setSearch("")
    setSearchOpen(false)
  }, [])

  const filteredRoles = React.useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return roles
    return roles.filter((role) => role.name.toLowerCase().includes(q))
  }, [roles, search])

  const handleCreateRole = React.useCallback(
    async (input: CreateRoleInput) => {
      try {
        const created = await createRoleMutation.mutateAsync(input)
        setCreateOpen(false)
        toast.success(t("role.notifications.created", { name: created.name }))
      } catch (err: unknown) {
        toast.error(
          getErrorMessage(err, t("role.createModal.errors.nameRequired")),
          {
            position: "top",
          }
        )
        throw err
      }
    },
    [createRoleMutation, t]
  )

  const handleEditRole = React.useCallback(
    async (id: string, input: UpdateRoleInput) => {
      try {
        await updateRoleMutation.mutateAsync({ id, input })
        setEditOpen(false)
        toast.success(t("role.notifications.updated"))
      } catch (err: unknown) {
        toast.error(
          getErrorMessage(err, t("role.editModal.errors.nameRequired")),
          {
            position: "top",
          }
        )
        throw err
      }
    },
    [updateRoleMutation, t]
  )

  const handleDeleteRole = React.useCallback(
    async (id: string) => {
      try {
        await deleteRoleMutation.mutateAsync(id)
        setDeleteAlertOpen(false)
        setSelectedRole(null)
        toast.success(t("role.notifications.deleted"))
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, t("role.notifications.error")), {
          position: "top",
        })
        throw err
      }
    },
    [deleteRoleMutation, t]
  )

  const handleCreatePress = React.useCallback(() => {
    if (onCreatePress) {
      onCreatePress()
    } else {
      setCreateOpen(true)
    }
  }, [onCreatePress])

  const handleRolePress = React.useCallback(
    (role: RoleSummaryResponse) => {
      if (onRolePress) {
        onRolePress(role)
      } else {
        router.push(`/(main)/roles/${role.id}`)
      }
    },
    [onRolePress]
  )

  const handleRoleActionsPress = React.useCallback(
    (role: RoleSummaryResponse) => {
      setSelectedRole(role)
      if (onRoleActionsPress) {
        onRoleActionsPress(role)
      } else {
        setActionSheetOpen(true)
      }
    },
    [onRoleActionsPress]
  )

  const handleEditPress = React.useCallback(
    (role: RoleSummaryResponse) => {
      setSelectedRole(role)
      if (onEditPress) {
        onEditPress(role)
      } else {
        setEditOpen(true)
      }
    },
    [onEditPress]
  )

  const handleDeletePress = React.useCallback(
    (role: RoleSummaryResponse) => {
      setSelectedRole(role)
      if (onDeletePress) {
        onDeletePress(role)
      } else {
        setDeleteAlertOpen(true)
      }
    },
    [onDeletePress]
  )

  return {
    roles: filteredRoles,
    allRoles: roles,
    isLoading: isRolesLoading || isPermissionsLoading,
    isFetching,
    error: rolesError,
    refetch,
    search,
    setSearch,
    searchOpen,
    setSearchOpen,
    handleCloseSearch,
    selectedRole,
    setSelectedRole,
    createOpen,
    setCreateOpen,
    editOpen,
    setEditOpen,
    actionSheetOpen,
    setActionSheetOpen,
    deleteAlertOpen,
    setDeleteAlertOpen,
    canEditRoles,
    handleCreatePress,
    handleRolePress,
    handleRoleActionsPress,
    handleEditPress,
    handleDeletePress,
    handleCreateRole,
    handleEditRole,
    handleDeleteRole,
    isSubmitting:
      createRoleMutation.isPending ||
      updateRoleMutation.isPending ||
      deleteRoleMutation.isPending,
  }
}

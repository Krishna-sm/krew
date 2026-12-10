import type {
  ArchiveDepartmentInput,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import { toApiError } from "@krew/infra/api-error"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { useDepartmentApi } from "./department-api"

export const departmentKeys = {
  all: ["departments"] as const,
  lists: () => [...departmentKeys.all, "list"] as const,
  list: (filters?: Partial<ListDepartmentsQuery>) =>
    [...departmentKeys.lists(), filters ?? {}] as const,
  details: () => [...departmentKeys.all, "detail"] as const,
  detail: (id: string) => [...departmentKeys.details(), id] as const,
  bySlug: (slug: string) => [...departmentKeys.all, "slug", slug] as const,
  members: (id: string) => [...departmentKeys.detail(id), "members"] as const,
  designations: (id: string) =>
    [...departmentKeys.detail(id), "designations"] as const,
}

export function useDepartmentsQuery(filters?: Partial<ListDepartmentsQuery>) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.list(filters),
    queryFn: ({ signal }) => api.listDepartments(filters, { signal }),
  })
}

export function useDepartmentQuery(id: string, enabled = true) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.detail(id),
    queryFn: ({ signal }) => api.getDepartment(id, { signal }),
    enabled: Boolean(id) && enabled,
    retry: (failureCount, error) => {
      const apiErr = toApiError(error)
      if (
        apiErr.kind === "aborted" ||
        apiErr.kind === "not_found" ||
        apiErr.status === 404
      ) {
        return false
      }
      return failureCount < 1
    },
  })
}

export function useDepartmentBySlugQuery(slug: string, enabled = true) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.bySlug(slug),
    queryFn: ({ signal }) => api.getDepartmentBySlug(slug, { signal }),
    enabled: Boolean(slug) && enabled,
    retry: (failureCount, error) => {
      const apiErr = toApiError(error)
      if (
        apiErr.kind === "aborted" ||
        apiErr.kind === "not_found" ||
        apiErr.status === 404
      ) {
        return false
      }
      return failureCount < 1
    },
  })
}

export function useDepartmentMembersQuery(id: string, enabled = true) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.members(id),
    queryFn: ({ signal }) => api.getDepartmentMembers(id, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useDepartmentDesignationsQuery(id?: string, enabled = true) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.designations(id ?? ""),
    queryFn: ({ signal }) => api.getDepartmentDesignations(id!, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useAddDepartmentMutation() {
  const api = useDepartmentApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateDepartmentInput) => api.addDepartment(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
    },
  })
}

export function useUpdateDepartmentMutation() {
  const api = useDepartmentApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDepartmentInput }) =>
      api.updateDepartment(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(variables.id),
      })
    },
  })
}

export function useArchiveDepartmentMutation() {
  const api = useDepartmentApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: ArchiveDepartmentInput
    }) => api.archiveDepartment(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(variables.id),
      })
    },
  })
}

export function useUnarchiveDepartmentMutation() {
  const api = useDepartmentApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.unarchiveDepartment(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(id),
      })
    },
  })
}

export function useTransferMembersMutation() {
  const api = useDepartmentApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BulkTransferMembersInput) => api.transferMembers(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}

export function useDeleteDepartmentMutation() {
  const api = useDepartmentApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.deleteDepartment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}

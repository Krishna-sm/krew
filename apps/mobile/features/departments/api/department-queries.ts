import type {
  ArchiveDepartmentInput,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  ListDepartmentsQuery,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import { toApiError } from "@krew/infra/api-error"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { departmentApi } from "./department-api"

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
  return useQuery({
    queryKey: departmentKeys.list(filters),
    queryFn: ({ signal }) => departmentApi.listDepartments(filters, { signal }),
  })
}

export function useDepartmentQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: departmentKeys.detail(id),
    queryFn: ({ signal }) => departmentApi.getDepartment(id, { signal }),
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
  return useQuery({
    queryKey: departmentKeys.bySlug(slug),
    queryFn: ({ signal }) =>
      departmentApi.getDepartmentBySlug(slug, { signal }),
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
  return useQuery({
    queryKey: departmentKeys.members(id),
    queryFn: ({ signal }) => departmentApi.getDepartmentMembers(id, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useDepartmentDesignationsQuery(id?: string, enabled = true) {
  return useQuery({
    queryKey: departmentKeys.designations(id ?? ""),
    queryFn: ({ signal }) =>
      departmentApi.getDepartmentDesignations(id!, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useAddDepartmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateDepartmentInput) =>
      departmentApi.addDepartment(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
    },
  })
}

export function useUpdateDepartmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateDepartmentInput }) =>
      departmentApi.updateDepartment(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(variables.id),
      })
    },
  })
}

export function useArchiveDepartmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: ArchiveDepartmentInput
    }) => departmentApi.archiveDepartment(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(variables.id),
      })
    },
  })
}

export function useUnarchiveDepartmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => departmentApi.unarchiveDepartment(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(id),
      })
    },
  })
}

export function useDeleteDepartmentMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => departmentApi.deleteDepartment(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: departmentKeys.detail(id),
      })
    },
  })
}

export function useTransferMembersMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BulkTransferMembersInput) =>
      departmentApi.transferMembers(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: departmentKeys.all })
    },
  })
}

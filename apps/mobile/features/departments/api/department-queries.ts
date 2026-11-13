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
  detail: (identifier: string) =>
    [...departmentKeys.details(), identifier] as const,
  members: (identifier: string) =>
    [...departmentKeys.detail(identifier), "members"] as const,
  designations: (identifier: string) =>
    [...departmentKeys.detail(identifier), "designations"] as const,
}

export function useDepartmentsQuery(filters?: Partial<ListDepartmentsQuery>) {
  return useQuery({
    queryKey: departmentKeys.list(filters),
    queryFn: () => departmentApi.listDepartments(filters),
  })
}

export function useDepartmentQuery(identifier: string, enabled = true) {
  return useQuery({
    queryKey: departmentKeys.detail(identifier),
    queryFn: () => departmentApi.getDepartment(identifier),
    enabled: Boolean(identifier) && enabled,
    retry: (failureCount, error) => {
      const apiErr = toApiError(error)
      if (apiErr.kind === "not_found" || apiErr.status === 404) return false
      return failureCount < 1
    },
  })
}

export function useDepartmentMembersQuery(identifier: string, enabled = true) {
  return useQuery({
    queryKey: departmentKeys.members(identifier),
    queryFn: () => departmentApi.getDepartmentMembers(identifier),
    enabled: Boolean(identifier) && enabled,
  })
}

export function useDepartmentDesignationsQuery(
  identifier?: string,
  enabled = true
) {
  return useQuery({
    queryKey: departmentKeys.designations(identifier ?? ""),
    queryFn: () => departmentApi.getDepartmentDesignations(identifier!),
    enabled: Boolean(identifier) && enabled,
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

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
  detail: (identifier: string) =>
    [...departmentKeys.details(), identifier] as const,
  members: (identifier: string) =>
    [...departmentKeys.detail(identifier), "members"] as const,
  designations: (identifier: string) =>
    [...departmentKeys.detail(identifier), "designations"] as const,
}

export function useDepartmentsQuery(filters?: Partial<ListDepartmentsQuery>) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.list(filters),
    queryFn: () => api.listDepartments(filters),
  })
}

export function useDepartmentQuery(identifier: string, enabled = true) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.detail(identifier),
    queryFn: () => api.getDepartment(identifier),
    enabled: Boolean(identifier) && enabled,
    retry: (failureCount, error) => {
      const apiErr = toApiError(error)
      if (apiErr.kind === "not_found" || apiErr.status === 404) return false
      return failureCount < 1
    },
  })
}

export function useDepartmentMembersQuery(identifier: string, enabled = true) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.members(identifier),
    queryFn: () => api.getDepartmentMembers(identifier),
    enabled: Boolean(identifier) && enabled,
  })
}

export function useDepartmentDesignationsQuery(
  identifier?: string,
  enabled = true
) {
  const api = useDepartmentApi()
  return useQuery({
    queryKey: departmentKeys.designations(identifier ?? ""),
    queryFn: () => api.getDepartmentDesignations(identifier!),
    enabled: Boolean(identifier) && enabled,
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

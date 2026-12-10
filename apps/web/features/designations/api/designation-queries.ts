import type {
  ArchiveDesignationInput,
  BulkTransferMembersInput,
  CreateDesignationInput,
  ListDesignationsQuery,
  UpdateDesignationInput,
} from "@krew/contracts-designation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { useDesignationApi } from "./designation-api"

export const designationKeys = {
  all: ["designations"] as const,
  lists: () => [...designationKeys.all, "list"] as const,
  list: (filters?: Partial<ListDesignationsQuery>) =>
    [...designationKeys.lists(), filters ?? {}] as const,
  details: () => [...designationKeys.all, "detail"] as const,
  detail: (id: string) => [...designationKeys.details(), id] as const,
}

export function useDesignationsQuery(
  filters?: Partial<ListDesignationsQuery>,
  enabled = true
) {
  const api = useDesignationApi()
  return useQuery({
    queryKey: designationKeys.list(filters),
    queryFn: ({ signal }) => api.listDesignations(filters, { signal }),
    enabled,
  })
}

export function useDesignationQuery(id: string, enabled = true) {
  const api = useDesignationApi()
  return useQuery({
    queryKey: designationKeys.detail(id),
    queryFn: ({ signal }) => api.getDesignation(id, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useAddDesignationMutation() {
  const api = useDesignationApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateDesignationInput) => api.addDesignation(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
    },
  })
}

export function useUpdateDesignationMutation() {
  const api = useDesignationApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateDesignationInput
    }) => api.updateDesignation(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(variables.id),
      })
    },
  })
}

export function useArchiveDesignationMutation() {
  const api = useDesignationApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: ArchiveDesignationInput
    }) => api.archiveDesignation(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(variables.id),
      })
    },
  })
}

export function useUnarchiveDesignationMutation() {
  const api = useDesignationApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.unarchiveDesignation(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(id),
      })
    },
  })
}

export function useTransferMembersMutation() {
  const api = useDesignationApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BulkTransferMembersInput) => api.transferMembers(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
    },
  })
}

export function useDeleteDesignationMutation() {
  const api = useDesignationApi()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => api.deleteDesignation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.all })
    },
  })
}

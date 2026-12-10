import type {
  ArchiveDesignationInput,
  BulkTransferMembersInput,
  CreateDesignationInput,
  ListDesignationsQuery,
  UpdateDesignationInput,
} from "@krew/contracts-designation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { designationApi } from "./designation-api"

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
  return useQuery({
    queryKey: designationKeys.list(filters),
    queryFn: ({ signal }) =>
      designationApi.listDesignations(filters, { signal }),
    enabled,
  })
}

export function useDesignationQuery(id: string, enabled = true) {
  return useQuery({
    queryKey: designationKeys.detail(id),
    queryFn: ({ signal }) => designationApi.getDesignation(id, { signal }),
    enabled: Boolean(id) && enabled,
  })
}

export function useAddDesignationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateDesignationInput) =>
      designationApi.addDesignation(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
    },
  })
}

export function useUpdateDesignationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: UpdateDesignationInput
    }) => designationApi.updateDesignation(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(variables.id),
      })
    },
  })
}

export function useArchiveDesignationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string
      input: ArchiveDesignationInput
    }) => designationApi.archiveDesignation(id, input),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(variables.id),
      })
    },
  })
}

export function useUnarchiveDesignationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => designationApi.unarchiveDesignation(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(id),
      })
    },
  })
}

export function useDeleteDesignationMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => designationApi.deleteDesignation(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: designationKeys.detail(id),
      })
    },
  })
}

export function useTransferMembersMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: BulkTransferMembersInput) =>
      designationApi.transferMembers(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: designationKeys.lists() })
    },
  })
}

import type {
  ArchiveDepartmentInput,
  ArchiveDepartmentResponse,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  ListDepartmentsQuery,
  TransferMembersResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import * as React from "react"
import { apiClient, type ApiClient } from "../../../lib/api-client"

export function createDepartmentApi(client: ApiClient = apiClient) {
  return {
    async listDepartments(
      query?: Partial<ListDepartmentsQuery>
    ): Promise<DepartmentSummaryResponse[]> {
      const res = await client.api.departments.$get({
        query: {
          search: query?.search,
          includeArchived:
            query?.includeArchived !== undefined
              ? String(query.includeArchived)
              : undefined,
        },
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Failed to fetch departments" }))
        throw error
      }
      return (await res.json()) as DepartmentSummaryResponse[]
    },

    async getDepartment(
      identifier: string
    ): Promise<DepartmentSummaryResponse> {
      const res = await client.api.departments[":identifier"].$get({
        param: { identifier },
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Department not found" }))
        throw error
      }
      return (await res.json()) as DepartmentSummaryResponse
    },

    async getDepartmentMembers(
      identifier: string
    ): Promise<DepartmentMemberResponse[]> {
      const res = await client.api.departments[":identifier"].members.$get({
        param: { identifier },
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Failed to fetch members" }))
        throw error
      }
      return (await res.json()) as DepartmentMemberResponse[]
    },

    async addDepartment(
      input: CreateDepartmentInput
    ): Promise<DepartmentSummaryResponse> {
      const res = await client.api.departments.$post({
        json: input,
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Failed to create department" }))
        throw error
      }
      return (await res.json()) as DepartmentSummaryResponse
    },

    async updateDepartment(
      id: string,
      input: UpdateDepartmentInput
    ): Promise<DepartmentSummaryResponse> {
      const res = await client.api.departments[":id"].$patch({
        param: { id },
        json: input,
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Failed to update department" }))
        throw error
      }
      return (await res.json()) as DepartmentSummaryResponse
    },

    async archiveDepartment(
      id: string,
      input: ArchiveDepartmentInput
    ): Promise<ArchiveDepartmentResponse> {
      const res = await client.api.departments[":id"].archive.$post({
        param: { id },
        json: input,
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Failed to archive department" }))
        throw error
      }
      return (await res.json()) as ArchiveDepartmentResponse
    },

    async transferMembers(
      input: BulkTransferMembersInput
    ): Promise<TransferMembersResponse> {
      const res = await client.api.departments.transfer.$post({
        json: input,
      })
      if (!res.ok) {
        const error = await res
          .json()
          .catch(() => ({ message: "Failed to transfer members" }))
        throw error
      }
      return (await res.json()) as TransferMembersResponse
    },
  }
}

export type DepartmentApi = ReturnType<typeof createDepartmentApi>

export function useDepartmentApi(client: ApiClient = apiClient): DepartmentApi {
  return React.useMemo(() => createDepartmentApi(client), [client])
}

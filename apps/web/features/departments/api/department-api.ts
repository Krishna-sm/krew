import type {
  ArchiveDepartmentInput,
  ArchiveDepartmentResponse,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentSummaryResponse,
  ListDepartmentsQuery,
  TransferMembersResponse,
  UnarchiveDepartmentResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import * as React from "react"
import { apiClient, type ApiClient } from "../../../lib/api-client"

async function handleResponse<T>(
  res: { ok: boolean; json: () => Promise<unknown> },
  fallbackMessage: string
): Promise<T> {
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: fallbackMessage }))
    throw error
  }
  return (await res.json()) as T
}

export function createDepartmentApi(client: ApiClient = apiClient) {
  return {
    async listDepartments(
      query?: Partial<ListDepartmentsQuery>
    ): Promise<DepartmentSummaryResponse[]> {
      const res = await client.api.departments.$get({
        query: {
          search: query?.search || undefined,
          status: query?.status,
          includeArchived:
            query?.includeArchived !== undefined
              ? String(query.includeArchived)
              : undefined,
        },
      })
      return handleResponse<DepartmentSummaryResponse[]>(
        res,
        "Failed to fetch departments"
      )
    },

    async getDepartment(
      identifier: string
    ): Promise<DepartmentSummaryResponse> {
      const res = await client.api.departments[":identifier"].$get({
        param: { identifier },
      })
      return handleResponse<DepartmentSummaryResponse>(
        res,
        "Department not found"
      )
    },

    async getDepartmentMembers(
      identifier: string
    ): Promise<DepartmentMemberResponse[]> {
      const res = await client.api.departments[":identifier"].members.$get({
        param: { identifier },
      })
      return handleResponse<DepartmentMemberResponse[]>(
        res,
        "Failed to fetch members"
      )
    },

    async addDepartment(
      input: CreateDepartmentInput
    ): Promise<DepartmentSummaryResponse> {
      const res = await client.api.departments.$post({
        json: input,
      })
      return handleResponse<DepartmentSummaryResponse>(
        res,
        "Failed to create department"
      )
    },

    async updateDepartment(
      id: string,
      input: UpdateDepartmentInput
    ): Promise<DepartmentSummaryResponse> {
      const res = await client.api.departments[":id"].$patch({
        param: { id },
        json: input,
      })
      return handleResponse<DepartmentSummaryResponse>(
        res,
        "Failed to update department"
      )
    },

    async archiveDepartment(
      id: string,
      input: ArchiveDepartmentInput
    ): Promise<ArchiveDepartmentResponse> {
      const res = await client.api.departments[":id"].archive.$post({
        param: { id },
        json: input,
      })
      return handleResponse<ArchiveDepartmentResponse>(
        res,
        "Failed to archive department"
      )
    },

    async unarchiveDepartment(
      id: string
    ): Promise<UnarchiveDepartmentResponse> {
      const res = await client.api.departments[":id"].unarchive.$post({
        param: { id },
      })
      return handleResponse<UnarchiveDepartmentResponse>(
        res,
        "Failed to unarchive department"
      )
    },

    async transferMembers(
      input: BulkTransferMembersInput
    ): Promise<TransferMembersResponse> {
      const res = await client.api.departments.transfer.$post({
        json: input,
      })
      return handleResponse<TransferMembersResponse>(
        res,
        "Failed to transfer members"
      )
    },
  }
}

export type DepartmentApi = ReturnType<typeof createDepartmentApi>

export function useDepartmentApi(client: ApiClient = apiClient): DepartmentApi {
  return React.useMemo(() => createDepartmentApi(client), [client])
}

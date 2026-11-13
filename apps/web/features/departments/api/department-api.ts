import { apiClient, apiResponse, type ApiClient } from "@/lib/api"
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
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"

export function createDepartmentApi(client: ApiClient = apiClient) {
  return {
    async listDepartments(
      query?: Partial<ListDepartmentsQuery>
    ): Promise<DepartmentSummaryResponse[]> {
      return apiResponse<DepartmentSummaryResponse[]>(
        client.api.departments.$get({
          query: {
            search: query?.search || undefined,
            status: query?.status,
            includeArchived:
              query?.includeArchived !== undefined
                ? String(query.includeArchived)
                : undefined,
          },
        }),
        "fetch departments"
      )
    },

    async getDepartment(
      identifier: string
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments[":identifier"].$get({
          param: { identifier },
        }),
        "fetch department"
      )
    },

    async getDepartmentMembers(
      identifier: string
    ): Promise<DepartmentMemberResponse[]> {
      return apiResponse<DepartmentMemberResponse[]>(
        client.api.departments[":identifier"].members.$get({
          param: { identifier },
        }),
        "fetch members"
      )
    },

    async getDepartmentDesignations(
      identifier: string
    ): Promise<DesignationSummaryResponse[]> {
      return apiResponse<DesignationSummaryResponse[]>(
        client.api.departments[":identifier"].designations.$get({
          param: { identifier },
        }),
        "fetch department designations"
      )
    },

    async addDepartment(
      input: CreateDepartmentInput
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments.$post({
          json: input,
        }),
        "create department"
      )
    },

    async updateDepartment(
      id: string,
      input: UpdateDepartmentInput
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments[":id"].$patch({
          param: { id },
          json: input,
        }),
        "update department"
      )
    },

    async archiveDepartment(
      id: string,
      input: ArchiveDepartmentInput
    ): Promise<ArchiveDepartmentResponse> {
      return apiResponse<ArchiveDepartmentResponse>(
        client.api.departments[":id"].archive.$post({
          param: { id },
          json: input,
        }),
        "archive department"
      )
    },

    async unarchiveDepartment(
      id: string
    ): Promise<UnarchiveDepartmentResponse> {
      return apiResponse<UnarchiveDepartmentResponse>(
        client.api.departments[":id"].unarchive.$post({
          param: { id },
        }),
        "restore department"
      )
    },

    async transferMembers(
      input: BulkTransferMembersInput
    ): Promise<TransferMembersResponse> {
      return apiResponse<TransferMembersResponse>(
        client.api.departments.transfer.$post({
          json: input,
        }),
        "transfer members"
      )
    },
  }
}

export type DepartmentApi = ReturnType<typeof createDepartmentApi>

export function useDepartmentApi(client: ApiClient = apiClient): DepartmentApi {
  return React.useMemo(() => createDepartmentApi(client), [client])
}

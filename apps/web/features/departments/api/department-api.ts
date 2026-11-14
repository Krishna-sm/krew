import type {
  ArchiveDepartmentInput,
  ArchiveDepartmentResponse,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentResponse,
  DepartmentSummaryResponse,
  ListDepartmentsQuery,
  TransferMembersResponse,
  UnarchiveDepartmentResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import * as React from "react"

import { apiClient, apiResponse, type ApiClient } from "@/lib/api"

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

    async getDepartment(id: string): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments[":id"].$get({
          param: { id },
        }),
        "fetch department"
      )
    },

    async getDepartmentBySlug(
      slug: string
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments.slug[":slug"].$get({
          param: { slug },
        }),
        "fetch department by slug"
      )
    },

    async getDepartmentMembers(
      id: string
    ): Promise<DepartmentMemberResponse[]> {
      return apiResponse<DepartmentMemberResponse[]>(
        client.api.departments[":id"].members.$get({
          param: { id },
        }),
        "fetch members"
      )
    },

    async getDepartmentDesignations(
      id: string
    ): Promise<DesignationSummaryResponse[]> {
      return apiResponse<DesignationSummaryResponse[]>(
        client.api.departments[":id"].designations.$get({
          param: { id },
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

    async deleteDepartment(id: string): Promise<DepartmentResponse> {
      return apiResponse<DepartmentResponse>(
        client.api.departments[":id"].$delete({
          param: { id },
        }),
        "delete department"
      )
    },
  }
}

export type DepartmentApi = ReturnType<typeof createDepartmentApi>

export function useDepartmentApi(client: ApiClient = apiClient): DepartmentApi {
  return React.useMemo(() => createDepartmentApi(client), [client])
}

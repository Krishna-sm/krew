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

import {
  apiClient,
  apiResponse,
  rpcInitOptions,
  type ApiClient,
  type ApiRequestOptions,
} from "@/lib/api"

export function createDepartmentApi(client: ApiClient = apiClient) {
  return {
    async listDepartments(
      query?: Partial<ListDepartmentsQuery>,
      options?: ApiRequestOptions
    ): Promise<DepartmentSummaryResponse[]> {
      return apiResponse<DepartmentSummaryResponse[]>(
        client.api.departments.$get(
          {
            query: {
              search: query?.search || undefined,
              status: query?.status,
              includeArchived:
                query?.includeArchived !== undefined
                  ? String(query.includeArchived)
                  : undefined,
            },
          },
          ...rpcInitOptions(options)
        ),
        "fetch departments"
      )
    },

    async getDepartment(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments[":id"].$get(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "fetch department"
      )
    },

    async getDepartmentBySlug(
      slug: string,
      options?: ApiRequestOptions
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments.slug[":slug"].$get(
          {
            param: { slug },
          },
          ...rpcInitOptions(options)
        ),
        "fetch department by slug"
      )
    },

    async getDepartmentMembers(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DepartmentMemberResponse[]> {
      return apiResponse<DepartmentMemberResponse[]>(
        client.api.departments[":id"].members.$get(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "fetch members"
      )
    },

    async getDepartmentDesignations(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DesignationSummaryResponse[]> {
      return apiResponse<DesignationSummaryResponse[]>(
        client.api.departments[":id"].designations.$get(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "fetch department designations"
      )
    },

    async addDepartment(
      input: CreateDepartmentInput,
      options?: ApiRequestOptions
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "create department"
      )
    },

    async updateDepartment(
      id: string,
      input: UpdateDepartmentInput,
      options?: ApiRequestOptions
    ): Promise<DepartmentSummaryResponse> {
      return apiResponse<DepartmentSummaryResponse>(
        client.api.departments[":id"].$patch(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "update department"
      )
    },

    async archiveDepartment(
      id: string,
      input: ArchiveDepartmentInput,
      options?: ApiRequestOptions
    ): Promise<ArchiveDepartmentResponse> {
      return apiResponse<ArchiveDepartmentResponse>(
        client.api.departments[":id"].archive.$post(
          {
            param: { id },
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "archive department"
      )
    },

    async unarchiveDepartment(
      id: string,
      options?: ApiRequestOptions
    ): Promise<UnarchiveDepartmentResponse> {
      return apiResponse<UnarchiveDepartmentResponse>(
        client.api.departments[":id"].unarchive.$post(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "restore department"
      )
    },

    async transferMembers(
      input: BulkTransferMembersInput,
      options?: ApiRequestOptions
    ): Promise<TransferMembersResponse> {
      return apiResponse<TransferMembersResponse>(
        client.api.departments.transfer.$post(
          {
            json: input,
          },
          ...rpcInitOptions(options)
        ),
        "transfer members"
      )
    },

    async deleteDepartment(
      id: string,
      options?: ApiRequestOptions
    ): Promise<DepartmentResponse> {
      return apiResponse<DepartmentResponse>(
        client.api.departments[":id"].$delete(
          {
            param: { id },
          },
          ...rpcInitOptions(options)
        ),
        "delete department"
      )
    },
  }
}

export type DepartmentApi = ReturnType<typeof createDepartmentApi>

export function useDepartmentApi(client: ApiClient = apiClient): DepartmentApi {
  return React.useMemo(() => createDepartmentApi(client), [client])
}

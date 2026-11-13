import type {
  ArchiveDepartmentInput,
  ArchiveDepartmentResponse,
  BulkTransferMembersInput,
  CreateDepartmentInput,
  DepartmentMemberResponse,
  DepartmentResponse,
  DepartmentSummaryResponse,
  TransferMembersResponse,
  UpdateDepartmentInput,
} from "@krew/contracts-department"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createDepartmentRoutes } from "./department"

type Client = ReturnType<typeof hc<ReturnType<typeof createDepartmentRoutes>>>

expectTypeOf<
  InferRequestType<Client["index"]["$post"]>["json"]
>().toEqualTypeOf<CreateDepartmentInput>()
expectTypeOf<
  InferRequestType<Client[":id"]["$patch"]>["json"]
>().toEqualTypeOf<UpdateDepartmentInput>()
expectTypeOf<
  InferRequestType<Client["transfer"]["$post"]>["json"]
>().toEqualTypeOf<BulkTransferMembersInput>()
expectTypeOf<
  InferRequestType<Client[":id"]["archive"]["$post"]>["json"]
>().toEqualTypeOf<ArchiveDepartmentInput>()

expectTypeOf<InferResponseType<Client["index"]["$get"], 200>>().toEqualTypeOf<
  DepartmentSummaryResponse[]
>()
expectTypeOf<
  InferResponseType<Client["index"]["$post"], 201>
>().toEqualTypeOf<DepartmentResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["$get"], 200>
>().toEqualTypeOf<DepartmentResponse>()
expectTypeOf<
  InferResponseType<Client["slug"][":slug"]["$get"], 200>
>().toEqualTypeOf<DepartmentResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["$patch"], 200>
>().toEqualTypeOf<DepartmentResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["$delete"], 200>
>().toEqualTypeOf<DepartmentResponse>()
expectTypeOf<
  InferResponseType<Client["transfer"]["$post"], 200>
>().toEqualTypeOf<TransferMembersResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["archive"]["$post"], 200>
>().toEqualTypeOf<ArchiveDepartmentResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["members"]["$get"], 200>
>().toEqualTypeOf<DepartmentMemberResponse[]>()
expectTypeOf<
  InferResponseType<Client[":id"]["designations"]["$get"], 200>
>().toEqualTypeOf<DesignationSummaryResponse[]>()

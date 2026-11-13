import type {
  ArchiveDesignationInput,
  ArchiveDesignationResponse,
  BulkTransferMembersInput,
  CreateDesignationInput,
  DesignationResponse,
  DesignationSummaryResponse,
  TransferMembersResponse,
  UnarchiveDesignationResponse,
  UpdateDesignationInput,
} from "@krew/contracts-designation"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createDesignationRoutes } from "./designation"

type Client = ReturnType<typeof hc<ReturnType<typeof createDesignationRoutes>>>

expectTypeOf<
  InferRequestType<Client["index"]["$post"]>["json"]
>().toEqualTypeOf<CreateDesignationInput>()
expectTypeOf<
  InferRequestType<Client[":id"]["$patch"]>["json"]
>().toEqualTypeOf<UpdateDesignationInput>()
expectTypeOf<
  InferRequestType<Client["transfer"]["$post"]>["json"]
>().toEqualTypeOf<BulkTransferMembersInput>()
expectTypeOf<
  InferRequestType<Client[":id"]["archive"]["$post"]>["json"]
>().toEqualTypeOf<ArchiveDesignationInput>()

expectTypeOf<InferResponseType<Client["index"]["$get"], 200>>().toEqualTypeOf<
  DesignationSummaryResponse[]
>()
expectTypeOf<
  InferResponseType<Client["index"]["$post"], 201>
>().toEqualTypeOf<DesignationResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["$get"], 200>
>().toEqualTypeOf<DesignationResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["$patch"], 200>
>().toEqualTypeOf<DesignationResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["$delete"], 200>
>().toEqualTypeOf<DesignationResponse>()
expectTypeOf<
  InferResponseType<Client["transfer"]["$post"], 200>
>().toEqualTypeOf<TransferMembersResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["archive"]["$post"], 200>
>().toEqualTypeOf<ArchiveDesignationResponse>()
expectTypeOf<
  InferResponseType<Client[":id"]["unarchive"]["$post"], 200>
>().toEqualTypeOf<UnarchiveDesignationResponse>()

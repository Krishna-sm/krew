import type {
  ArchiveEmployeeInput,
  ArchiveEmployeeResponse,
  CheckEmployeeAvailabilityQuery,
  CreateEmployeeInput,
  EmployeeAvailabilityResponse,
  EmployeeListResponse,
  EmployeeResponse,
  UnarchiveEmployeeResponse,
  UpdateEmployeeInput,
} from "@krew/contracts-employee"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createEmployeeRoutes } from "./employee"

type Client = ReturnType<typeof hc<ReturnType<typeof createEmployeeRoutes>>>

expectTypeOf<
  InferResponseType<Client["index"]["$get"], 200>
>().toEqualTypeOf<EmployeeListResponse>()

expectTypeOf<
  InferRequestType<Client["index"]["$post"]>["json"]
>().toEqualTypeOf<CreateEmployeeInput>()

expectTypeOf<
  InferResponseType<Client["index"]["$post"], 201>
>().toEqualTypeOf<EmployeeResponse>()

expectTypeOf<
  InferRequestType<Client["check-availability"]["$get"]>["query"]
>().toEqualTypeOf<CheckEmployeeAvailabilityQuery>()

expectTypeOf<
  InferResponseType<Client["check-availability"]["$get"], 200>
>().toEqualTypeOf<EmployeeAvailabilityResponse>()

expectTypeOf<
  InferResponseType<Client[":id"]["$get"], 200>
>().toEqualTypeOf<EmployeeResponse>()

expectTypeOf<
  InferRequestType<Client[":id"]["$patch"]>["json"]
>().toEqualTypeOf<UpdateEmployeeInput>()

expectTypeOf<
  InferResponseType<Client[":id"]["$patch"], 200>
>().toEqualTypeOf<EmployeeResponse>()

expectTypeOf<
  InferRequestType<Client[":id"]["archive"]["$post"]>["json"]
>().toEqualTypeOf<ArchiveEmployeeInput>()

expectTypeOf<
  InferResponseType<Client[":id"]["archive"]["$post"], 200>
>().toEqualTypeOf<ArchiveEmployeeResponse>()

expectTypeOf<
  InferResponseType<Client[":id"]["unarchive"]["$post"], 200>
>().toEqualTypeOf<UnarchiveEmployeeResponse>()

expectTypeOf<
  InferResponseType<Client[":id"]["$delete"], 200>
>().toEqualTypeOf<EmployeeResponse>()

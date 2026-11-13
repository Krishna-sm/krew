import type {
  MeResponse,
  RolePolicies,
  RoleSummaryResponse,
} from "@krew/contracts-access-control"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createMeRoutes } from "./me"
import type { createRoleRoutes } from "./roles"

type RolesClient = ReturnType<typeof hc<ReturnType<typeof createRoleRoutes>>>
type MeClient = ReturnType<typeof hc<ReturnType<typeof createMeRoutes>>>

expectTypeOf<
  InferResponseType<RolesClient["index"]["$get"], 200>
>().toEqualTypeOf<RoleSummaryResponse[]>()
expectTypeOf<
  InferResponseType<RolesClient[":id"]["policies"]["$get"], 200>
>().toEqualTypeOf<RolePolicies>()
expectTypeOf<
  InferRequestType<RolesClient[":id"]["policies"]["$put"]>["json"]
>().toEqualTypeOf<RolePolicies>()
expectTypeOf<
  InferResponseType<RolesClient[":id"]["policies"]["$put"], 200>
>().toEqualTypeOf<RolePolicies>()

expectTypeOf<
  InferResponseType<MeClient["index"]["$get"], 200>
>().toEqualTypeOf<MeResponse>()

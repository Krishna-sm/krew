import type {
  LatestReleaseQuery,
  LatestReleaseResponse,
} from "@krew/contracts-app-release"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createAppReleaseRoutes } from "./app-release"

type Client = ReturnType<typeof hc<ReturnType<typeof createAppReleaseRoutes>>>

expectTypeOf<
  InferRequestType<Client["latest"]["$get"]>["query"]
>().toEqualTypeOf<LatestReleaseQuery>()
expectTypeOf<
  InferResponseType<Client["latest"]["$get"], 200>
>().toEqualTypeOf<LatestReleaseResponse>()

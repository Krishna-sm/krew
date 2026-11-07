import type {
  CreateEmployeeInput,
  EmployeeResponse,
} from "@krew/contracts-employee"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"
import type { createEmployeeRoutes } from "./employee"

type Client = ReturnType<typeof hc<ReturnType<typeof createEmployeeRoutes>>>

expectTypeOf<
  InferRequestType<Client["index"]["$post"]>["json"]
>().toEqualTypeOf<CreateEmployeeInput>()

expectTypeOf<
  InferResponseType<Client["index"]["$post"], 201>
>().toEqualTypeOf<EmployeeResponse>()

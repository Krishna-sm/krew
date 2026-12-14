import type {
  CreateCustomThemeInput,
  CustomThemeRecord,
  MeThemeResponse,
  UpdateCustomThemeInput,
  UpdateThemePreferenceInput,
  UserThemePreference,
} from "@krew/contracts-theme"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createMeRoutes } from "./me"

type Client = ReturnType<typeof hc<ReturnType<typeof createMeRoutes>>>

expectTypeOf<
  InferRequestType<Client["theme"]["$put"]>["json"]
>().toEqualTypeOf<UpdateThemePreferenceInput>()

expectTypeOf<
  InferRequestType<Client["custom-themes"]["$post"]>["json"]
>().toEqualTypeOf<CreateCustomThemeInput>()

expectTypeOf<
  InferRequestType<Client["custom-themes"][":id"]["$patch"]>["json"]
>().toEqualTypeOf<UpdateCustomThemeInput>()

expectTypeOf<
  InferResponseType<Client["theme"]["$get"], 200>
>().toEqualTypeOf<MeThemeResponse>()

expectTypeOf<
  InferResponseType<Client["theme"]["$put"], 200>
>().toEqualTypeOf<UserThemePreference>()

expectTypeOf<
  InferResponseType<Client["custom-themes"]["$post"], 201>
>().toEqualTypeOf<CustomThemeRecord>()

expectTypeOf<
  InferResponseType<Client["custom-themes"][":id"]["$patch"], 200>
>().toEqualTypeOf<CustomThemeRecord>()

expectTypeOf<
  InferResponseType<Client["custom-themes"][":id"]["$delete"], 200>
>().toEqualTypeOf<{ id: string }>()

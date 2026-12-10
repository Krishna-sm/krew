import type {
  CloneHolidaysResponse,
  CreateHolidayCalendarInput,
  CreateHolidayInput,
  DeleteHolidayResponse,
  HolidayCalendar,
  HolidayResponse,
  RestrictedHolidayPoolResponse,
  RestrictedHolidaySelectionResponse,
  SelectRestrictedHolidayInput,
  UpcomingHoliday,
  UpdateHolidayInput,
  UpdateWorkCalendarPolicyInput,
  WorkCalendarPolicy,
} from "@krew/contracts-holiday"
import type { hc, InferRequestType, InferResponseType } from "hono/client"
import { expectTypeOf } from "vitest"

import type { createHolidayRoutes } from "./holiday"
import type { createHolidayCalendarRoutes } from "./holiday-calendar"
import type { createWorkCalendarPolicyRoutes } from "./work-calendar-policy"

type HolidayClient = ReturnType<
  typeof hc<ReturnType<typeof createHolidayRoutes>>
>
type CalendarClient = ReturnType<
  typeof hc<ReturnType<typeof createHolidayCalendarRoutes>>
>
type PolicyClient = ReturnType<
  typeof hc<ReturnType<typeof createWorkCalendarPolicyRoutes>>
>

// Work Calendar Policy
expectTypeOf<
  InferRequestType<PolicyClient["index"]["$put"]>["json"]
>().toEqualTypeOf<UpdateWorkCalendarPolicyInput>()
expectTypeOf<
  InferResponseType<PolicyClient["index"]["$get"], 200>
>().toEqualTypeOf<WorkCalendarPolicy>()
expectTypeOf<
  InferResponseType<PolicyClient["index"]["$put"], 200>
>().toEqualTypeOf<WorkCalendarPolicy>()

// Holiday Calendars
expectTypeOf<
  InferRequestType<CalendarClient["index"]["$post"]>["json"]
>().toEqualTypeOf<CreateHolidayCalendarInput>()
expectTypeOf<
  InferResponseType<CalendarClient["index"]["$get"], 200>
>().toEqualTypeOf<HolidayCalendar[]>()
expectTypeOf<
  InferResponseType<CalendarClient["index"]["$post"], 201>
>().toEqualTypeOf<HolidayCalendar>()
expectTypeOf<
  InferResponseType<CalendarClient[":id"]["holidays"]["$get"], 200>
>().toEqualTypeOf<HolidayResponse[]>()
expectTypeOf<
  InferResponseType<
    CalendarClient[":id"]["clone-from"][":sourceYear"]["$post"],
    200
  >
>().toEqualTypeOf<CloneHolidaysResponse>()

// Holidays
expectTypeOf<
  InferRequestType<HolidayClient["index"]["$post"]>["json"]
>().toEqualTypeOf<CreateHolidayInput>()
expectTypeOf<
  InferRequestType<HolidayClient[":id"]["$patch"]>["json"]
>().toEqualTypeOf<UpdateHolidayInput>()
expectTypeOf<
  InferRequestType<HolidayClient["restricted-selection"]["$post"]>["json"]
>().toEqualTypeOf<SelectRestrictedHolidayInput>()

expectTypeOf<
  InferResponseType<HolidayClient["upcoming"]["$get"], 200>
>().toEqualTypeOf<UpcomingHoliday[]>()
expectTypeOf<
  InferResponseType<HolidayClient["restricted-pool"]["$get"], 200>
>().toEqualTypeOf<RestrictedHolidayPoolResponse>()
expectTypeOf<
  InferResponseType<HolidayClient["restricted-selection"]["$post"], 200>
>().toEqualTypeOf<RestrictedHolidaySelectionResponse>()
expectTypeOf<
  InferResponseType<
    HolidayClient["restricted-selection"][":holidayId"]["$delete"],
    200
  >
>().toEqualTypeOf<RestrictedHolidaySelectionResponse>()
expectTypeOf<
  InferResponseType<HolidayClient["index"]["$post"], 201>
>().toEqualTypeOf<HolidayResponse>()
expectTypeOf<
  InferResponseType<HolidayClient[":id"]["$patch"], 200>
>().toEqualTypeOf<HolidayResponse>()
expectTypeOf<
  InferResponseType<HolidayClient[":id"]["$delete"], 200>
>().toEqualTypeOf<DeleteHolidayResponse>()

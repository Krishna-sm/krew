import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { EmployeeShiftEditForm } from "./employee-shift-edit-form"

const mockSchedule = [
  { dayOfWeek: 0, isWorkingDay: false, workMode: "IN_OFFICE" },
  {
    dayOfWeek: 1,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
  },
  {
    dayOfWeek: 2,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
  },
  {
    dayOfWeek: 3,
    isWorkingDay: true,
    workMode: "REMOTE_WFH",
    startTime: "09:30:00",
    endTime: "18:30:00",
  },
  {
    dayOfWeek: 4,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
  },
  {
    dayOfWeek: 5,
    isWorkingDay: true,
    workMode: "REMOTE_WFH",
    startTime: "09:30:00",
    endTime: "18:30:00",
  },
  { dayOfWeek: 6, isWorkingDay: false, workMode: "IN_OFFICE" },
]

vi.mock("../api", () => ({
  useWeeklyScheduleQuery: () => ({
    data: mockSchedule,
    isLoading: false,
  }),
  useUpdateWeeklyScheduleMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

describe("EmployeeShiftEditForm", () => {
  it("renders 7-day schedule configuration with form controls", () => {
    const queryClient = new QueryClient()

    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EmployeeShiftEditForm employeeId="emp-123" onBack={() => {}} />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("Monday")
    expect(html).toContain("Tuesday")
    expect(html).toContain("Wednesday")
    expect(html).toContain("Thursday")
    expect(html).toContain("Friday")
    expect(html).toContain("Saturday")
    expect(html).toContain("Sunday")
    expect(html).toContain("In Office")
    expect(html).toContain("Remote (WFH)")
    expect(html).not.toContain("Edit Weekly Work Schedule")
  })

  it("renders cancel and save buttons when hideHeaderActions is false", () => {
    const queryClient = new QueryClient()

    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EmployeeShiftEditForm
            employeeId="emp-123"
            onBack={() => {}}
            hideHeaderActions={false}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("Save")
    expect(html).toContain("Cancel")
  })
})

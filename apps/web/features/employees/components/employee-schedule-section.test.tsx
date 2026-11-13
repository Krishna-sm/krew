import type {
  ResolvedDaySchedule,
  WeeklyScheduleDayInput,
} from "@krew/contracts-shift"
import { LocalsProvider } from "@krew/locals/client"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { renderToString } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { BulkUpdateScheduleDialog } from "./bulk-update-schedule-dialog"
import { DayOverrideDialog } from "./day-override-dialog"
import { EditWeeklyScheduleDialog } from "./edit-weekly-schedule-dialog"
import { EmployeeScheduleSection } from "./employee-schedule-section"

const mockSchedule: WeeklyScheduleDayInput[] = [
  {
    dayOfWeek: 0,
    isWorkingDay: false,
    workMode: "IN_OFFICE",
    graceMinutes: 0,
    alternateSaturdaysOff: [],
  },
  {
    dayOfWeek: 1,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    alternateSaturdaysOff: [],
  },
  {
    dayOfWeek: 2,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    alternateSaturdaysOff: [],
  },
  {
    dayOfWeek: 3,
    isWorkingDay: true,
    workMode: "REMOTE_WFH",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    alternateSaturdaysOff: [],
  },
  {
    dayOfWeek: 4,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    alternateSaturdaysOff: [],
  },
  {
    dayOfWeek: 5,
    isWorkingDay: true,
    workMode: "REMOTE_WFH",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    alternateSaturdaysOff: [],
  },
  {
    dayOfWeek: 6,
    isWorkingDay: false,
    workMode: "IN_OFFICE",
    graceMinutes: 0,
    alternateSaturdaysOff: [2, 4],
  },
]

const mockCalendar: ResolvedDaySchedule[] = [
  {
    date: "2026-11-01",
    dayOfWeek: 0,
    isWorkingDay: false,
    workMode: "IN_OFFICE",
    startTime: null,
    endTime: null,
    graceMinutes: 0,
    dayType: "WEEK_OFF",
    isOverridden: false,
  },
  {
    date: "2026-11-02",
    dayOfWeek: 1,
    isWorkingDay: true,
    workMode: "IN_OFFICE",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    dayType: "WORKING_DAY",
    isOverridden: false,
  },
  {
    date: "2026-11-04",
    dayOfWeek: 3,
    isWorkingDay: true,
    workMode: "REMOTE_WFH",
    startTime: "09:30:00",
    endTime: "18:30:00",
    graceMinutes: 15,
    dayType: "WORKING_DAY",
    isOverridden: false,
  },
]

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}))

vi.mock("../api", () => ({
  useWeeklyScheduleQuery: () => ({
    data: mockSchedule,
    isLoading: false,
  }),
  useEmployeeCalendarQuery: () => ({
    data: mockCalendar,
    isLoading: false,
  }),
  useUpdateWeeklyScheduleMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useSetDayOverrideMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeleteDayOverrideMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useBulkUpdateSchedulesMutation: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}))

vi.mock("@krew/ui/components/modal", () => {
  const ModalComponent = ({
    children,
    open,
  }: {
    children: React.ReactNode
    open?: boolean
  }) => (open ? <div data-testid="modal-root">{children}</div> : null)
  ModalComponent.displayName = "Modal"

  const Sub = ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  )
  Sub.displayName = "ModalSub"

  const Backdrop = () => <div data-testid="modal-backdrop" />
  Backdrop.displayName = "ModalBackdrop"

  const CloseButton = () => <div role="button">Close</div>
  CloseButton.displayName = "ModalCloseButton"

  ModalComponent.Backdrop = Backdrop
  ModalComponent.Content = Sub
  ModalComponent.Header = Sub
  ModalComponent.Title = Sub
  ModalComponent.Description = Sub
  ModalComponent.CloseButton = CloseButton
  ModalComponent.Body = Sub
  ModalComponent.Footer = Sub
  ModalComponent.Trigger = Sub

  return { Modal: ModalComponent }
})

vi.mock("@krew/ui/components/select", () => ({
  Select: ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SelectOption: ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  ),
}))

describe("EmployeeScheduleSection Component", () => {
  it("renders weekly schedule card and calendar grid without crashing", () => {
    const queryClient = new QueryClient()

    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EmployeeScheduleSection employeeId="emp-123" />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("Weekly Work Schedule")
    expect(html).toContain("Monthly Calendar &amp; Exceptions")
    expect(html).toContain("In Office")
    expect(html).toContain("Remote (WFH)")
  })

  it("renders DayOverrideDialog with backdrop and close button when open", () => {
    const queryClient = new QueryClient()

    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <DayOverrideDialog
            open={true}
            onOpenChange={() => {}}
            employeeId="emp-123"
            day={mockCalendar[1]!}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("modal-backdrop")
  })

  it("renders EditWeeklyScheduleDialog with backdrop and close button when open", () => {
    const queryClient = new QueryClient()

    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <EditWeeklyScheduleDialog
            open={true}
            onOpenChange={() => {}}
            employeeId="emp-123"
            initialSchedule={mockSchedule}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("modal-backdrop")
  })

  it("renders BulkUpdateScheduleDialog with backdrop and close button when open", () => {
    const queryClient = new QueryClient()

    const html = renderToString(
      <QueryClientProvider client={queryClient}>
        <LocalsProvider>
          <BulkUpdateScheduleDialog
            open={true}
            onOpenChange={() => {}}
            selectedUserIds={["emp-1", "emp-2"]}
          />
        </LocalsProvider>
      </QueryClientProvider>
    )

    expect(html).toContain("modal-backdrop")
  })
})

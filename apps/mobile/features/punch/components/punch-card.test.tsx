import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { usePunchCard } from "../hooks/use-punch-card"
import { PunchCard } from "./punch-card"

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

vi.mock("../hooks/use-punch-card", () => ({
  usePunchCard: () => ({
    status: "punched_in",
    punchInTime: "09:30 am",
    punchOutTime: "--/--",
    workedHoursDisplay: "6 Hrs",
    progress: 0.75,
    dateDisplay: "09-02-2024",
    isOnline: true,
    isBusy: false,
    handlePunch: vi.fn(),
    locationSheetProps: {
      open: false,
      status: "undetermined",
      loading: false,
      onAction: vi.fn(),
      onDismiss: vi.fn(),
    },
  }),
}))

vi.mock("./punch-progress-ring", () => ({
  PunchProgressRing: ({
    label,
    progress,
  }: {
    label: string
    progress: number
  }) => (
    <div
      data-testid="mock-progress-ring"
      data-label={label}
      data-progress={progress}
    />
  ),
}))

type TestElement = React.ReactElement<{
  testID?: string
  className?: string
  children?: React.ReactNode
  disabled?: boolean
  loading?: boolean
  onPress?: () => void
}>

function findButtonInCard(element: TestElement): TestElement | undefined {
  const rootChildren = React.Children.toArray(
    element.props.children
  ) as TestElement[]
  // Second child is the main content row
  const mainContent = rootChildren[1]
  const contentChildren = React.Children.toArray(
    mainContent?.props.children
  ) as TestElement[]
  // First child of main content is the left column
  const leftColumn = contentChildren[0]
  const leftChildren = React.Children.toArray(
    leftColumn?.props.children
  ) as TestElement[]
  // Second child of left column is the Button
  return leftChildren[1]
}

function getButtonLabel(button: TestElement | undefined): string | undefined {
  if (typeof button?.props.children === "string") {
    return button.props.children
  }
  const labelElement = button?.props.children as TestElement | undefined
  return labelElement?.props.children as string | undefined
}

describe("PunchCard", () => {
  const mockHandlePunch = vi.fn()

  const defaultMockState: ReturnType<typeof usePunchCard> = {
    status: "punched_in",
    punchInTime: "09:30 am",
    punchOutTime: "--/--",
    workedHoursDisplay: "6 Hrs",
    progress: 0.75,
    dateDisplay: "09-02-2024",
    isOnline: true,
    isBusy: false,
    handlePunch: mockHandlePunch,
    locationSheetProps: {
      open: false,
      status: "undetermined",
      loading: false,
      onAction: vi.fn(),
      onDismiss: vi.fn(),
    },
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders with default punched_in state matching the design mockup", () => {
    const element = PunchCard({ cardState: defaultMockState }) as TestElement

    expect(element.props.testID).toBe("punch-card")

    const rootChildren = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(rootChildren.length).toBe(2) // Date and Main Content Row

    const button = findButtonInCard(element)
    expect(button?.props.testID).toBe("punch-card-action-button")
    expect(button?.props.disabled).toBe(false)
    expect(button?.props.loading).toBe(false)
    expect(getButtonLabel(button)).toBe("common.actions.punchOut")
  })

  it("renders Punch In action when punched_out", () => {
    const punchedOutState: ReturnType<typeof usePunchCard> = {
      ...defaultMockState,
      status: "punched_out",
      punchInTime: "09:30 am",
      punchOutTime: "06:30 pm",
      workedHoursDisplay: "8 Hrs",
      progress: 1.0,
    }

    const element = PunchCard({ cardState: punchedOutState }) as TestElement
    const button = findButtonInCard(element)

    expect(getButtonLabel(button)).toBe("common.actions.punchIn")
  })

  it("disables button when offline", () => {
    const offlineState: ReturnType<typeof usePunchCard> = {
      ...defaultMockState,
      isOnline: false,
    }

    const element = PunchCard({ cardState: offlineState }) as TestElement
    const button = findButtonInCard(element)

    expect(button?.props.disabled).toBe(true)
  })

  it("triggers handlePunch on button press", () => {
    const element = PunchCard({ cardState: defaultMockState }) as TestElement
    const button = findButtonInCard(element)

    button?.props.onPress?.()
    expect(mockHandlePunch).toHaveBeenCalledTimes(1)
  })
})

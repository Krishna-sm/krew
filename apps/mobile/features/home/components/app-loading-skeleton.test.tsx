import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { AppLoadingSkeleton } from "./app-loading-skeleton"

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 44, bottom: 34, left: 0, right: 0 }),
}))

interface TestProps {
  testID?: string
  children?: React.ReactNode
  style?: unknown
  contentContainerStyle?: {
    paddingHorizontal?: number
    paddingTop?: number
    paddingBottom?: number
  }
}

type TestElement = React.ReactElement<TestProps>

function findByTestId(element: unknown, testID: string): TestElement | null {
  if (!React.isValidElement(element)) return null
  const el = element as TestElement
  if (el.props?.testID === testID) return el
  const children = React.Children.toArray(el.props?.children)
  for (const child of children) {
    const found = findByTestId(child, testID)
    if (found) return found
  }
  return null
}

describe("AppLoadingSkeleton", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders with default layout and all sections enabled", () => {
    const element = AppLoadingSkeleton({}) as TestElement
    expect(element.props.testID).toBe("app-loading-skeleton")

    // Default sections exist in the tree
    expect(findByTestId(element, "skeleton-header")).not.toBeNull()
    expect(findByTestId(element, "skeleton-punch-card")).not.toBeNull()
    expect(findByTestId(element, "skeleton-quick-actions")).not.toBeNull()
    expect(findByTestId(element, "skeleton-upcoming-leaves")).not.toBeNull()
    expect(findByTestId(element, "skeleton-upcoming-birthdays")).not.toBeNull()
  })

  it("allows custom testID", () => {
    const element = AppLoadingSkeleton({
      testID: "custom-loading-skeleton",
    }) as TestElement
    expect(element.props.testID).toBe("custom-loading-skeleton")
  })

  it("respects visibility flags to toggle sections off", () => {
    const element = AppLoadingSkeleton({
      showHeader: false,
      showPunchCard: false,
      showQuickActions: false,
      showUpcomingLeaves: false,
      showUpcomingBirthdays: false,
    }) as TestElement

    expect(findByTestId(element, "skeleton-header")).toBeNull()
    expect(findByTestId(element, "skeleton-punch-card")).toBeNull()
    expect(findByTestId(element, "skeleton-quick-actions")).toBeNull()
    expect(findByTestId(element, "skeleton-upcoming-leaves")).toBeNull()
    expect(findByTestId(element, "skeleton-upcoming-birthdays")).toBeNull()
  })

  it("renders non-scrollable container when scrollable is false", () => {
    const element = AppLoadingSkeleton({
      scrollable: false,
    }) as TestElement

    expect(findByTestId(element, "skeleton-header")).not.toBeNull()
    expect(findByTestId(element, "skeleton-punch-card")).not.toBeNull()
  })

  it("renders custom children when provided", () => {
    const customChild = (
      <AppLoadingSkeleton.Section
        testID="custom-section"
        titleWidth={180}
        itemCount={3}
      />
    )
    const element = AppLoadingSkeleton({
      children: customChild,
    }) as TestElement

    expect(findByTestId(element, "custom-section")).not.toBeNull()
    expect(findByTestId(element, "skeleton-punch-card")).toBeNull()
  })

  describe("Subcomponents", () => {
    it("renders SkeletonHeader standalone with custom topInset and elements", () => {
      const header = AppLoadingSkeleton.Header({
        topInset: 50,
      }) as TestElement
      expect(header.props.testID).toBe("skeleton-header")
      expect(header.props.style).toEqual({ paddingTop: 50 })
      expect(findByTestId(header, "skeleton-header-greeting")).not.toBeNull()
      expect(findByTestId(header, "skeleton-header-subtitle")).not.toBeNull()
      expect(findByTestId(header, "skeleton-header-bell")).not.toBeNull()
      expect(findByTestId(header, "skeleton-header-avatar")).not.toBeNull()
    })

    it("renders SkeletonPunchCard standalone with date, button, and ring", () => {
      const punchCard = AppLoadingSkeleton.PunchCard({}) as TestElement
      expect(punchCard.props.testID).toBe("skeleton-punch-card")
      expect(findByTestId(punchCard, "skeleton-punch-card-date")).not.toBeNull()
      expect(
        findByTestId(punchCard, "skeleton-punch-card-button")
      ).not.toBeNull()
      expect(findByTestId(punchCard, "skeleton-punch-card-ring")).not.toBeNull()
    })

    it("renders SkeletonQuickActions with custom count", () => {
      const quickActions = AppLoadingSkeleton.QuickActions({
        count: 2,
      }) as TestElement
      expect(quickActions.props.testID).toBe("skeleton-quick-actions")
      expect(
        findByTestId(quickActions, "skeleton-quick-actions-title")
      ).not.toBeNull()
      expect(
        findByTestId(quickActions, "skeleton-quick-actions-item-0")
      ).not.toBeNull()
      expect(
        findByTestId(quickActions, "skeleton-quick-actions-item-1")
      ).not.toBeNull()
      expect(
        findByTestId(quickActions, "skeleton-quick-actions-item-2")
      ).toBeNull()
    })

    it("renders SkeletonUpcomingLeaves with custom count", () => {
      const leaves = AppLoadingSkeleton.UpcomingLeaves({
        itemCount: 1,
      }) as TestElement
      expect(leaves.props.testID).toBe("skeleton-upcoming-leaves")
      expect(
        findByTestId(leaves, "skeleton-upcoming-leaves-title")
      ).not.toBeNull()
      expect(
        findByTestId(leaves, "skeleton-upcoming-leaves-item-0")
      ).not.toBeNull()
      expect(findByTestId(leaves, "skeleton-upcoming-leaves-item-1")).toBeNull()
    })

    it("renders SkeletonUpcomingBirthdays with custom count", () => {
      const birthdays = AppLoadingSkeleton.UpcomingBirthdays({
        itemCount: 3,
      }) as TestElement
      expect(birthdays.props.testID).toBe("skeleton-upcoming-birthdays")
      expect(
        findByTestId(birthdays, "skeleton-upcoming-birthdays-title")
      ).not.toBeNull()
      expect(
        findByTestId(birthdays, "skeleton-upcoming-birthdays-item-2")
      ).not.toBeNull()
    })

    it("renders SkeletonSection with custom title and action toggle", () => {
      const sectionWithAction = AppLoadingSkeleton.Section({
        testID: "test-sec",
        showAction: true,
      }) as TestElement
      expect(findByTestId(sectionWithAction, "test-sec-title")).not.toBeNull()
      expect(findByTestId(sectionWithAction, "test-sec-action")).not.toBeNull()
      expect(findByTestId(sectionWithAction, "test-sec-item-0")).not.toBeNull()

      const sectionWithoutAction = AppLoadingSkeleton.Section({
        testID: "test-sec",
        showAction: false,
      }) as TestElement
      expect(findByTestId(sectionWithoutAction, "test-sec-action")).toBeNull()
    })

    it("renders SkeletonCard and SkeletonRow", () => {
      const card = AppLoadingSkeleton.Card({}) as TestElement
      expect(card.props.testID).toBe("skeleton-generic-card")

      const row = AppLoadingSkeleton.Row({}) as TestElement
      expect(row.props.testID).toBe("skeleton-generic-row")
    })
  })
})

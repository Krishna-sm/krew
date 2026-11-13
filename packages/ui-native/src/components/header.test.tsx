import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "./button"
import { Header, HeaderBannerContext, HeaderBannerProvider } from "./header"
import { Icon } from "./icon"
import { Typography } from "./typography"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

let activeBannerContext: React.ReactNode = null

function withHooks() {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: <T,>(init: T) => [
        typeof init === "function" ? (init as () => T)() : init,
        vi.fn(),
      ],
      useEffect: (effect: () => void) => effect(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: (ctx: unknown) =>
        ctx === HeaderBannerContext ? activeBannerContext : null,
    }
  }
}

type TestElement = React.ReactElement<{
  testID?: string
  className?: string
  children?: React.ReactNode
  variant?: string
  name?: string
  color?: string
  accessibilityRole?: string
  accessibilityLabel?: string
  accessibilityState?: { disabled?: boolean }
  onPress?: (e?: unknown) => void
  onChangeText?: (text: string) => void
  value?: string
  placeholder?: string
  disabled?: boolean
  style?: unknown
}>

function render(node: React.ReactNode): TestElement {
  withHooks()
  if (!node) return null as unknown as TestElement
  if (Array.isArray(node)) {
    return node.flat().map((c) => render(c)) as unknown as TestElement
  }
  if (typeof node !== "object" || !("type" in node)) {
    return node as unknown as TestElement
  }
  const element = node as React.ReactElement

  const props = element.props as Record<string, unknown>

  if (
    element.type === HeaderBannerProvider ||
    element.type === HeaderBannerContext.Provider
  ) {
    const prev = activeBannerContext
    activeBannerContext = (element.props as { value: React.ReactNode }).value
    const child = (element.props as { children: React.ReactNode }).children
    const res = render(child)
    activeBannerContext = prev
    return res
  }

  if (
    element.type === Typography ||
    element.type === Icon ||
    element.type === Button
  ) {
    return element as TestElement
  }

  if (typeof element.type === "function") {
    const rendered = (element.type as (props: unknown) => React.ReactNode)(
      element.props
    )
    return render(rendered)
  }

  const children = props.children as React.ReactNode
  let renderedChildren: React.ReactNode = children
  if (Array.isArray(children)) {
    renderedChildren = children.flat().map((c) => render(c))
  } else if (children && typeof children === "object" && "type" in children) {
    renderedChildren = render(children as React.ReactElement)
  }

  return React.cloneElement(element, undefined, renderedChildren) as TestElement
}

function findByTestId(node: TestElement, testID: string): TestElement | null {
  if (!node || typeof node !== "object") return null
  if (node.props?.testID === testID) return node
  const children = React.Children.toArray(
    node.props?.children as React.ReactNode
  ) as TestElement[]
  for (const child of children) {
    const found = findByTestId(child, testID)
    if (found) return found
  }
  return null
}

beforeEach(() => {
  withHooks()
  vi.clearAllMocks()
})

describe("Header (Native)", () => {
  it("renders root container with accessibilityRole='header' and surface background by default", () => {
    const element = render(
      <Header topInset={44}>
        <Header.Title>Dashboard</Header.Title>
      </Header>
    )

    expect(element.props.testID).toBe("header-root")
    expect(element.props.accessibilityRole).toBe("header")
    expect(element.props.className).toContain("bg-surface")
    expect(element.props.className).toContain("border-b")

    const style = element.props.style as [{ paddingTop: number }, unknown]
    expect(style[0].paddingTop).toBe(44)
  })

  it("supports background='none' with transparent surface and border", () => {
    const element = render(
      <Header background="none">
        <Header.Title>Transparent</Header.Title>
      </Header>
    )

    expect(element.props.className).toContain("bg-transparent")
    expect(element.props.className).toContain("border-transparent")
    expect(element.props.className).not.toContain("bg-surface")
  })

  it("renders Header.BackButton with back arrow and ghost Button primitive", () => {
    const handleBack = vi.fn()
    const button = Header.BackButton({
      onPress: handleBack,
      accessibilityLabel: "Go back",
    }) as TestElement

    expect(button.type).toBe(Button)
    expect(button.props.variant).toBe("ghost")
    expect(button.props.testID).toBe("header-back-button")
    expect(button.props.accessibilityLabel).toBe("Go back")

    button.props.onPress?.()
    expect(handleBack).toHaveBeenCalledTimes(1)
  })

  it("disables Header.BackButton when disabled=true", () => {
    const button = Header.BackButton({
      disabled: true,
    }) as TestElement

    expect(button.props.disabled).toBe(true)
    expect(button.props.className).toContain("rounded-button")
  })

  it("renders Header.Title with alignment='center' and alignment='left'", () => {
    const centerTitle = render(
      <Header.Title alignment="center">Directory</Header.Title>
    )
    expect(centerTitle.props.className).toContain("items-center")

    const centerTypography = React.Children.toArray(
      centerTitle.props.children
    )[0] as TestElement
    expect(centerTypography.props.className).toContain("text-center")

    const leftTitle = render(
      <Header.Title alignment="left">Directory</Header.Title>
    )
    expect(leftTitle.props.className).toContain("items-start")

    const leftTypography = React.Children.toArray(
      leftTitle.props.children
    )[0] as TestElement
    expect(leftTypography.props.className).toContain("text-left")
  })

  it("renders Header.Action using Button with icon and badge variants", () => {
    const handlePress = vi.fn()
    const actionNode = Header.Action({
      icon: "Bell",
      accessibilityLabel: "Notifications",
      onPress: handlePress,
      badge: true,
    }) as TestElement

    expect(actionNode.type).toBe(Button)
    expect(actionNode.props.accessibilityLabel).toBe("Notifications")
    expect(actionNode.props.variant).toBe("ghost")

    const rendered = render(actionNode)
    const badgeDot = findByTestId(rendered, "header-action-badge-dot")
    expect(badgeDot).toBeDefined()

    actionNode.props.onPress?.()
    expect(handlePress).toHaveBeenCalledTimes(1)

    const actionWithCount = render(
      Header.Action({
        icon: "Bell",
        accessibilityLabel: "Notifications",
        badge: 12,
      })
    )
    const badgeCount = findByTestId(
      actionWithCount,
      "header-action-badge-count"
    )
    expect(badgeCount).toBeDefined()
  })

  it("supports the user's exact compound namespace API", () => {
    const goBack = vi.fn()

    const header = render(
      <Header background="surface">
        <Header.BackButton onPress={goBack} />
        <Header.Content>
          <Header.Title alignment="left">Employees</Header.Title>
        </Header.Content>
        <Header.Actions>
          <Header.Action
            icon="Bell"
            accessibilityLabel="Notifications"
            onPress={vi.fn()}
          />
        </Header.Actions>
      </Header>
    )

    expect(header.props.testID).toBe("header-root")
    expect(findByTestId(header, "header-back-button")).toBeDefined()
    expect(findByTestId(header, "header-title")).toBeDefined()
    expect(findByTestId(header, "header-actions")).toBeDefined()
  })

  it("renders custom banner below header row when provided via prop", () => {
    const banner = <Button testID="header-test-banner">Banner Alert</Button>
    const header = render(
      <Header banner={banner}>
        <Header.Title>Test Title</Header.Title>
      </Header>
    )

    expect(findByTestId(header, "header-banner-slot")).toBeDefined()
    expect(findByTestId(header, "header-test-banner")).toBeDefined()
  })

  it("renders custom banner provided via HeaderBannerProvider", () => {
    const banner = <Button testID="provider-banner">Offline Notice</Button>
    const tree = render(
      <HeaderBannerProvider value={banner}>
        <Header>
          <Header.Title>Provider Title</Header.Title>
        </Header>
      </HeaderBannerProvider>
    )

    expect(findByTestId(tree, "header-banner-slot")).toBeDefined()
    expect(findByTestId(tree, "provider-banner")).toBeDefined()
  })
})

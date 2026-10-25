import * as React from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  Button,
  ButtonContext,
  type ButtonContextValue,
  type ButtonSize,
  type ButtonVariant,
  useButtonContext,
  VARIANT_CLASSES,
} from "./button"
import { Icon } from "./icon"
import { Typography } from "./typography"

const internals = (
  React as unknown as {
    __CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE?: {
      H?: unknown
    }
  }
).__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE

let activeContext: ButtonContextValue | null = null

function withHooks() {
  if (internals) {
    internals.H = {
      useRef: <T,>(val: T) => ({ current: val }),
      useState: (init: unknown) => [
        typeof init === "function" ? (init as () => unknown)() : init,
        vi.fn(),
      ],
      useEffect: (effect: () => void) => effect(),
      useSyncExternalStore: (_subscribe: unknown, get: () => unknown) => get(),
      useCallback: <T,>(fn: T) => fn,
      useMemo: <T,>(fn: () => T) => fn(),
      useContext: (ctx: unknown) => {
        if (ctx === ButtonContext) return activeContext
        return null
      },
    }
  }
}

type TestElement = React.ReactElement<{
  children?: React.ReactNode
  variant?: string
  color?: string
  size?: number | string
  name?: string
  testID?: string
  className?: string
  disabled?: boolean
  accessibilityRole?: string
  accessibilityLabel?: string
  accessibilityState?: { disabled?: boolean; busy?: boolean }
  onPress?: unknown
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

  if (element.type === ButtonContext.Provider) {
    const prev = activeContext
    activeContext = (element.props as { value: ButtonContextValue }).value
    const child = (element.props as { children: React.ReactNode }).children
    const res = render(child)
    activeContext = prev
    return res
  }

  if (element.type === Typography || element.type === Icon) {
    return element as TestElement
  }

  if (typeof element.type === "function") {
    const rendered = (element.type as (props: unknown) => React.ReactNode)(
      element.props
    )
    return render(rendered)
  }

  const props = element.props as Record<string, unknown>
  const children = props.children as React.ReactNode
  let renderedChildren: React.ReactNode = children
  if (Array.isArray(children)) {
    renderedChildren = children.flat().map((c) => render(c))
  } else if (children && typeof children === "object" && "type" in children) {
    renderedChildren = render(children as React.ReactElement)
  }

  return React.cloneElement(element, undefined, renderedChildren) as TestElement
}

describe("Button (Native)", () => {
  beforeEach(() => {
    activeContext = null
    withHooks()
  })

  it("renders with default primary variant, md size, and compound subcomponents (Icon + Label)", () => {
    const element = render(
      <Button variant="primary" size="md">
        <Button.Icon name="CalendarCheck" />
        <Button.Label>Schedule Interview</Button.Label>
      </Button>
    )

    expect(element).toBeDefined()
    expect(element.props.accessibilityRole).toBe("button")
    expect(element.props.disabled).toBe(false)
    expect(element.props.accessibilityState?.disabled).toBe(false)
    expect(element.props.accessibilityState?.busy).toBe(false)
    expect(element.props.className).toContain("bg-brand-strong")
    expect(element.props.className).toContain("min-h-[44px]")

    const renderedChildren = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(renderedChildren.length).toBe(2)

    const iconElement = renderedChildren[0]!
    expect(iconElement.props.testID).toBe("button-icon")
    expect(iconElement.props.size).toBe(20)
    expect(iconElement.props.color).toBe("surface")

    const labelElement = renderedChildren[1]!
    expect(labelElement.props.testID).toBe("button-label")
    expect(labelElement.props.children).toBe("Schedule Interview")
    expect(labelElement.props.variant).toBe("body-14-medium")
    expect(labelElement.props.color).toBe("surface")
  })

  it("supports composition layouts: Label + Icon (trailing icon)", () => {
    const element = render(
      <Button variant="secondary" size="sm">
        <Button.Label>Next Step</Button.Label>
        <Button.Icon name="CaretRight" />
      </Button>
    )

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(2)

    const labelElement = children[0]!
    const iconElement = children[1]!

    expect(labelElement.props.children).toBe("Next Step")
    expect(labelElement.props.variant).toBe("caption-12-medium")
    expect(labelElement.props.color).toBe("text")

    expect(iconElement.props.size).toBe(20)
    expect(iconElement.props.color).toBe("text")
  })

  it("supports composition layouts: Icon only", () => {
    const element = render(
      <Button variant="ghost" size="md" accessibilityLabel="Search">
        <Button.Icon name="Search" />
      </Button>
    )

    expect(element.props.accessibilityLabel).toBe("Search")
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(1)
    expect(children[0]!.props.testID).toBe("button-icon")
    expect(children[0]!.props.color).toBe("brand-text")
  })

  it("supports composition layouts: Dual Icons (leading + trailing)", () => {
    const element = render(
      <Button variant="ghost" size="sm">
        <Button.Icon name="Sparkle" />
        <Button.Label>AI Generate</Button.Label>
        <Button.Icon name="CaretDown" />
      </Button>
    )

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(3)

    expect(children[0]!.props.color).toBe("brand-text")
    expect(children[1]!.props.children).toBe("AI Generate")
    expect(children[2]!.props.color).toBe("brand-text")
  })

  it("renders all 4 variants with correct style tokens and content colors", () => {
    const variants: Record<
      ButtonVariant,
      { expectedColor: string; expectedClass: string }
    > = {
      primary: {
        expectedColor: "surface",
        expectedClass: "bg-brand-strong",
      },
      secondary: {
        expectedColor: "text",
        expectedClass: "bg-surface border border-border",
      },
      ghost: {
        expectedColor: "brand-text",
        expectedClass: "bg-transparent",
      },
      destructive: {
        expectedColor: "status-rejected",
        expectedClass: "bg-status-rejected-bg",
      },
    }

    for (const [variant, expected] of Object.entries(variants)) {
      const element = render(
        <Button variant={variant as ButtonVariant}>
          <Button.Label>{variant}</Button.Label>
        </Button>
      )

      expect(element.props.className).toContain(expected.expectedClass)
      expect(VARIANT_CLASSES[variant as ButtonVariant]).toContain(
        expected.expectedClass
      )
      const children = React.Children.toArray(
        element.props.children
      ) as TestElement[]
      const label = children[0]!
      expect(label.props.color).toBe(expected.expectedColor)
    }
  })

  it("renders all 3 sizes with correct typography variants and icon sizes", () => {
    const sizeCases: Array<
      [ButtonSize, { typographyVariant: string; iconSize: number }]
    > = [
      ["sm", { typographyVariant: "caption-12-medium", iconSize: 20 }],
      ["md", { typographyVariant: "body-14-medium", iconSize: 20 }],
      ["lg", { typographyVariant: "subhead-16", iconSize: 22 }],
    ]

    for (const [size, expected] of sizeCases) {
      const element = render(
        <Button size={size}>
          <Button.Icon name="Plus" />
          <Button.Label>{size}</Button.Label>
        </Button>
      )

      const children = React.Children.toArray(
        element.props.children
      ) as TestElement[]
      const iconElement = children[0]!
      const labelElement = children[1]!

      expect(iconElement.props.size).toBe(expected.iconSize)
      expect(labelElement.props.variant).toBe(expected.typographyVariant)
    }
  })

  it("provides full ButtonContext value (variant, size, disabled, loading, contentColor, iconSize, className)", () => {
    let capturedContext: ButtonContextValue | null = null

    function ContextConsumer() {
      capturedContext = useButtonContext()
      return null
    }

    render(
      <Button
        variant="destructive"
        size="lg"
        className="custom-btn-class"
        disabled
      >
        <ContextConsumer />
      </Button>
    )

    const ctx = capturedContext as ButtonContextValue | null
    expect(ctx).toBeDefined()
    expect(ctx?.variant).toBe("destructive")
    expect(ctx?.size).toBe("lg")
    expect(ctx?.disabled).toBe(true)
    expect(ctx?.loading).toBe(false)
    expect(ctx?.contentColor).toBe("text-muted")
    expect(ctx?.iconSize).toBe(22)
    expect(ctx?.className).toBe("custom-btn-class")
  })

  it("renders ActivityIndicator with loadingPosition left (default) and disables the button while keeping children", () => {
    const element = render(
      <Button loading>
        <Button.Label>Submitting</Button.Label>
      </Button>
    )

    expect(element.props.disabled).toBe(true)
    expect(element.props.accessibilityState?.busy).toBe(true)
    expect(element.props.accessibilityState?.disabled).toBe(true)

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(2)
    const spinner = children[0]!
    const label = children[1]!

    expect(spinner.props.testID).toBe("button-spinner")
    expect(spinner.props.size).toBe("small")
    expect(label.props.children).toBe("Submitting")
  })

  it("renders ActivityIndicator with loadingPosition right", () => {
    const element = render(
      <Button loading loadingPosition="right">
        <Button.Label>Saving</Button.Label>
      </Button>
    )

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(2)
    const label = children[0]!
    const spinner = children[1]!

    expect(label.props.children).toBe("Saving")
    expect(spinner.props.testID).toBe("button-spinner")
  })

  it("handles disabled state with muted color and disabled pressable", () => {
    const element = render(
      <Button disabled>
        <Button.Icon name="Plus" />
        <Button.Label>Disabled action</Button.Label>
      </Button>
    )

    expect(element.props.disabled).toBe(true)
    expect(element.props.accessibilityState?.disabled).toBe(true)

    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    const iconElement = children[0]!
    const labelElement = children[1]!

    expect(iconElement.props.color).toBe("text-muted")
    expect(labelElement.props.color).toBe("text-muted")
  })

  it("throws descriptive runtime error if Button.Label is used outside <Button>", () => {
    activeContext = null
    expect(() => render(<Button.Label>Orphan</Button.Label>)).toThrow(
      "[Button] Subcomponents must be used within a <Button>."
    )
  })

  it("throws descriptive runtime error if Button.Icon is used outside <Button>", () => {
    activeContext = null
    expect(() => render(<Button.Icon name="Plus" />)).toThrow(
      "[Button] Subcomponents must be used within a <Button>."
    )
  })

  it("passes onPress, accessibilityLabel, and testID", () => {
    const onPressMock = vi.fn()
    const element = render(
      <Button
        onPress={onPressMock}
        accessibilityLabel="Accessible Label"
        testID="custom-button-id"
      >
        <Button.Label>Test</Button.Label>
      </Button>
    )

    expect(element.props.onPress).toBe(onPressMock)
    expect(element.props.accessibilityLabel).toBe("Accessible Label")
    expect(element.props.testID).toBe("custom-button-id")
  })

  it("falls back gracefully when raw string children are provided", () => {
    const element = render(<Button>Direct String</Button>)
    const children = React.Children.toArray(
      element.props.children
    ) as TestElement[]
    expect(children.length).toBe(1)
    expect(children[0]!.props.testID).toBe("button-label")
    expect(children[0]!.props.children).toBe("Direct String")
  })
})

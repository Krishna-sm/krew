import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, within } from "storybook/test"
import { Icon } from "../icon"
import { Typography } from "../typography"
import { Button } from "./button"

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "destructive"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
    disabled: {
      control: "boolean",
    },
    loading: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

const HEIGHTS = { sm: 36, md: 44, lg: 52 } as const

async function expectHeight(button: HTMLElement, size: keyof typeof HEIGHTS) {
  await expect(button.getBoundingClientRect().height).toBe(HEIGHTS[size])
}

/** Disabled and loading buttons can't be clicked or focused. */
async function expectInert(button: HTMLElement) {
  await expect(button).toBeDisabled()
  await expect(button).toHaveAttribute("aria-disabled", "true")
  await expect(getComputedStyle(button).pointerEvents).toBe("none")
}

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Button Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Button primitive for Web (<code>@krew/ui</code>) adheres to{" "}
          <code>docs/design.md §6 Component 1: Button</code>. It is a
          lightweight semantic wrapper around <code>&lt;button&gt;</code> that
          allows direct children to inherit styling and typography naturally
          without context overhead.
        </Typography>
      </div>

      {/* Architecture Principles */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Core Principles
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              1. Semantic Wrapper
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Direct children inherit font-family, font-size, line-height, and
              text color through native CSS inheritance.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Token Mappings
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Zero arbitrary hex values. Variants, sizes, and radii resolve
              strictly from <code>@krew/ui-shared/tokens</code> and Tailwind
              semantic utility classes.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. ESLint Enforced
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Raw <code>&lt;button&gt;</code> HTML elements are restricted via{" "}
              <code>@krew/eslint-config/next-js</code> to mandate design-system
              compliance across screens.
            </Typography>
          </div>
        </div>
      </section>

      {/* Variants & Tokens Matrix */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Variants & Token Specs
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Primary
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              High-emphasis main action. Background <code>brand-strong</code>,
              text <code>surface</code>.
            </Typography>
            <div className="pt-2">
              <Button variant="primary" size="md">
                <Icon name="Plus" size={20} />
                Primary Action
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Secondary
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Medium-emphasis support action. Background <code>surface</code>,
              1px border <code>border</code>, text <code>text</code>.
            </Typography>
            <div className="pt-2">
              <Button variant="secondary" size="md">
                <Icon name="Filter" size={20} />
                Secondary Action
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Ghost
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Low-emphasis clean action. Background <code>transparent</code>,
              text <code>brand-text</code>, hover background{" "}
              <code>brand-soft</code>.
            </Typography>
            <div className="pt-2">
              <Button variant="ghost" size="md">
                <Icon name="Heart" size={20} />
                Ghost Action
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Destructive
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              High-consequence destructive action. Background{" "}
              <code>status-rejected-bg</code>, text <code>status-rejected</code>
              .
            </Typography>
            <div className="pt-2">
              <Button variant="destructive" size="md">
                <Icon name="XCircle" size={20} />
                Destructive Action
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Sizes Matrix */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Sizes & Scale Specs
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4 space-y-2">
            <Typography variant="subhead-16" color="text">
              Small (sm)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Height: 36px (<code>h-9</code>) • Padding: 8px 14px • Gap: 6px •
              Text: <code>caption-12-medium</code> • Icon: 20px
            </Typography>
            <div className="pt-2">
              <Button variant="primary" size="sm">
                <Icon name="CalendarCheck" size={20} />
                Small (36px)
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-2">
            <Typography variant="subhead-16" color="text">
              Medium (md)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Height: 44px (<code>h-11</code>) • Padding: 10px 18px • Gap: 8px •
              Text: <code>body-14-medium</code> • Icon: 20px
            </Typography>
            <div className="pt-2">
              <Button variant="primary" size="md">
                <Icon name="CalendarCheck" size={20} />
                Medium (44px)
              </Button>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-2">
            <Typography variant="subhead-16" color="text">
              Large (lg)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Height: 52px (<code>h-[52px]</code>) • Padding: 14px 24px • Gap:
              10px • Text: <code>subhead-16</code> • Icon: 22px
            </Typography>
            <div className="pt-2">
              <Button variant="primary" size="lg">
                <Icon name="CalendarCheck" size={22} />
                Large (52px)
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive States */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Interactive States
          </Typography>
        </div>
        <div className="flex flex-wrap items-center gap-4 rounded-card border border-border bg-surface p-6">
          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Default State
            </Typography>
            <Button variant="primary" size="md">
              Default
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Hover State (Opacity 0.9)
            </Typography>
            <Button variant="primary" size="md" className="opacity-90">
              Hovered
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Pressed (Scale 0.98, Opacity 0.85)
            </Typography>
            <Button
              variant="primary"
              size="md"
              className="scale-[0.98] opacity-85"
            >
              Pressed
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Disabled State (Opacity 0.5)
            </Typography>
            <Button variant="primary" size="md" disabled>
              Disabled
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Loading State (aria-busy)
            </Typography>
            <Button variant="primary" size="md" loading>
              <Icon name="ArrowsClockwise" size={20} className="animate-spin" />
              Loading...
            </Button>
          </div>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 1,
        name: "Button Primitive Documentation",
      })
    ).toBeVisible()
    for (const name of [
      "Primary Action",
      "Secondary Action",
      "Ghost Action",
      "Destructive Action",
    ]) {
      await expect(canvas.getByRole("button", { name })).toBeEnabled()
    }
    await expectHeight(
      canvas.getByRole("button", { name: "Small (36px)" }),
      "sm"
    )
    await expectHeight(
      canvas.getByRole("button", { name: "Medium (44px)" }),
      "md"
    )
    await expectHeight(
      canvas.getByRole("button", { name: "Large (52px)" }),
      "lg"
    )
    await expectInert(canvas.getByRole("button", { name: "Disabled" }))
    const loading = canvas.getByRole("button", { name: "Loading..." })
    await expectInert(loading)
    await expect(loading).toHaveAttribute("aria-busy", "true")
  },
}

export const Default: Story = {
  args: {
    variant: "primary",
    size: "md",
    disabled: false,
    loading: false,
    onClick: fn(),
  },
  render: (args) => (
    <Button {...args}>
      <Icon name="Plus" size={20} />
      Apply Leave
    </Button>
  ),
  play: async ({ canvas, args }) => {
    const button = canvas.getByRole("button", { name: "Apply Leave" })
    await expect(button).toHaveAttribute("type", "button")
    await expect(button).not.toHaveAttribute("aria-busy")
    await expectHeight(button, "md")

    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)

    await userEvent.tab()
    await userEvent.tab({ shift: true })
    await expect(button).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard(" ")
    await expect(args.onClick).toHaveBeenCalledTimes(3)
  },
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Button variant="primary">
        <Icon name="Plus" size={20} />
        Primary
      </Button>
      <Button variant="secondary">
        <Icon name="Filter" size={20} />
        Secondary
      </Button>
      <Button variant="ghost">
        <Icon name="Heart" size={20} />
        Ghost
      </Button>
      <Button variant="destructive">
        <Icon name="XCircle" size={20} />
        Destructive
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const backgrounds = new Set<string>()
    for (const name of ["Primary", "Secondary", "Ghost", "Destructive"]) {
      const button = canvas.getByRole("button", { name })
      await expect(button).toBeEnabled()
      await expect(button.querySelector("svg")).toHaveAttribute(
        "aria-hidden",
        "true"
      )
      backgrounds.add(getComputedStyle(button).backgroundColor)
    }
    // Every variant has its own fill.
    await expect(backgrounds.size).toBe(4)
  },
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Button size="sm">
        <Icon name="Plus" size={20} />
        Small (36px)
      </Button>
      <Button size="md">
        <Icon name="Plus" size={20} />
        Medium (44px)
      </Button>
      <Button size="lg">
        <Icon name="Plus" size={22} />
        Large (52px)
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    await expectHeight(
      canvas.getByRole("button", { name: "Small (36px)" }),
      "sm"
    )
    await expectHeight(
      canvas.getByRole("button", { name: "Medium (44px)" }),
      "md"
    )
    await expectHeight(
      canvas.getByRole("button", { name: "Large (52px)" }),
      "lg"
    )
  },
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-4">
        <Button variant="primary">Default</Button>
        <Button variant="primary" disabled>
          Disabled
        </Button>
        <Button variant="primary" loading>
          <Icon name="ArrowsClockwise" size={20} className="animate-spin" />
          Loading...
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="secondary">Default</Button>
        <Button variant="secondary" disabled>
          Disabled
        </Button>
        <Button variant="secondary" loading>
          <Icon name="ArrowsClockwise" size={20} className="animate-spin" />
          Loading...
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost">Default</Button>
        <Button variant="ghost" disabled>
          Disabled
        </Button>
        <Button variant="ghost" loading>
          <Icon name="ArrowsClockwise" size={20} className="animate-spin" />
          Loading...
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="destructive">Default</Button>
        <Button variant="destructive" disabled>
          Disabled
        </Button>
        <Button variant="destructive" loading>
          <Icon name="ArrowsClockwise" size={20} className="animate-spin" />
          Loading...
        </Button>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const enabled = canvas.getAllByRole("button", { name: "Default" })
    const disabled = canvas.getAllByRole("button", { name: "Disabled" })
    const loading = canvas.getAllByRole("button", { name: "Loading..." })
    await expect(enabled).toHaveLength(4)
    await expect(disabled).toHaveLength(4)
    await expect(loading).toHaveLength(4)

    for (const button of enabled) {
      await expect(button).toBeEnabled()
      await expect(button).not.toHaveAttribute("aria-busy")
    }
    for (const button of disabled) {
      await expectInert(button)
      await expect(button).not.toHaveAttribute("aria-busy")
    }
    for (const button of loading) {
      await expectInert(button)
      await expect(button).toHaveAttribute("aria-busy", "true")
    }

    // Tab skips the disabled and loading buttons.
    await userEvent.tab()
    for (const button of enabled) {
      await expect(button).toHaveFocus()
      await userEvent.tab()
    }
  },
}

export const CompositionGallery: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-6">
      <div className="space-y-2">
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="uppercase"
        >
          Icon Positioning
        </Typography>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md">
            <Icon name="Plus" size={20} />
            Left Icon
          </Button>
          <Button variant="primary" size="md">
            Right Icon
            <Icon name="ChevronRight" size={20} />
          </Button>
          <Button variant="secondary" size="md" aria-label="Search">
            <Icon name="Search" size={20} />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Typography
          variant="body-14-medium"
          color="text-muted"
          className="uppercase"
        >
          HR Workflow Actions
        </Typography>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md">
            <Icon name="CalendarCheck" size={20} />
            Swipe to Check In
          </Button>
          <Button variant="secondary" size="md">
            <Icon name="FirstAid" size={20} />
            Apply Medical Leave
          </Button>
          <Button variant="destructive" size="sm">
            <Icon name="X" size={20} />
            Reject Request
          </Button>
        </div>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const left = canvas.getByRole("button", { name: "Left Icon" })
    const right = canvas.getByRole("button", { name: "Right Icon" })
    await expect(left.firstElementChild?.tagName.toLowerCase()).toBe("svg")
    await expect(right.lastElementChild?.tagName.toLowerCase()).toBe("svg")

    // An icon-only button takes its name from aria-label.
    const search = canvas.getByRole("button", { name: "Search" })
    await expect(search).toHaveTextContent("")

    await expectHeight(
      canvas.getByRole("button", { name: "Reject Request" }),
      "sm"
    )
    for (const name of ["Swipe to Check In", "Apply Medical Leave"]) {
      await expectHeight(canvas.getByRole("button", { name }), "md")
    }
  },
}

export const TypographyLabels: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-4">
      {(["primary", "secondary", "ghost", "destructive"] as const).map(
        (variant) => (
          <div key={variant} className="flex items-center gap-4">
            <Button variant={variant} size="sm">
              <Icon name="CheckCircle" size="sm" />
              <Typography as="span" variant="caption-12-medium">
                Repository
              </Typography>
            </Button>
            <Button variant={variant} size="md">
              <Icon name="CheckCircle" size={20} />
              <Typography as="span" variant="body-14-medium">
                Repository
              </Typography>
            </Button>
            <Button variant={variant} size="md" disabled>
              <Typography as="span" variant="body-14-medium">
                Disabled
              </Typography>
            </Button>
          </div>
        )
      )}
    </div>
  ),
  play: async ({ canvas }) => {
    const labels = canvas.getAllByRole("button", { name: "Repository" })
    await expect(labels).toHaveLength(8)
    for (const button of labels) {
      // A Typography child keeps the button's text color.
      const label = within(button).getByText("Repository")
      await expect(label.tagName).toBe("SPAN")
      await expect(getComputedStyle(label).color).toBe(
        getComputedStyle(button).color
      )
    }
    for (const button of canvas.getAllByRole("button", { name: "Disabled" })) {
      await expectInert(button)
    }
  },
}

import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"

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
}

export const Default: Story = {
  args: {
    variant: "primary",
    size: "md",
    disabled: false,
    loading: false,
  },
  render: (args) => (
    <Button {...args}>
      <Icon name="Plus" size={20} />
      Apply Leave
    </Button>
  ),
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
}

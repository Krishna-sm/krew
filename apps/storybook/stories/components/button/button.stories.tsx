import { Button, Typography } from "@krew/ui"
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
          <code>docs/design.md §6 Component 1: Button</code>. It uses a
          composable wrapper pattern with <code>Button.Label</code> (powered by{" "}
          <code>Typography</code>) and <code>Button.Icon</code> (powered by the
          Lucide registry).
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
              1. Composition Over Bloat
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Eliminates prop explosions like <code>iconLeft</code>,{" "}
              <code>iconRight</code>, and <code>loadingText</code>. Compose with{" "}
              <code>Button.Label</code> and <code>Button.Icon</code>.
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
              strictly from <code>@krew/tokens</code> and Tailwind semantic
              utility classes.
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
              text <code>surface</code> (light) / <code>bg</code> (dark).
            </Typography>
            <div className="pt-2">
              <Button variant="primary" size="md">
                <Button.Icon name="Plus" />
                <Button.Label>Primary Action</Button.Label>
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
                <Button.Icon name="Filter" />
                <Button.Label>Secondary Action</Button.Label>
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
                <Button.Icon name="Heart" />
                <Button.Label>Ghost Action</Button.Label>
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
                <Button.Icon name="XCircle" />
                <Button.Label>Destructive Action</Button.Label>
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
                <Button.Icon name="CalendarCheck" />
                <Button.Label>Small (36px)</Button.Label>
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
                <Button.Icon name="CalendarCheck" />
                <Button.Label>Medium (44px)</Button.Label>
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
                <Button.Icon name="CalendarCheck" />
                <Button.Label>Large (52px)</Button.Label>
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
              <Button.Label>Default</Button.Label>
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Hover State (Opacity 0.9)
            </Typography>
            <Button variant="primary" size="md" className="opacity-90">
              <Button.Label>Hovered</Button.Label>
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
              <Button.Label>Pressed</Button.Label>
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Disabled State (Opacity 0.5)
            </Typography>
            <Button variant="primary" size="md" disabled>
              <Button.Label>Disabled</Button.Label>
            </Button>
          </div>

          <div className="space-y-1">
            <Typography variant="caption-12" color="text-muted">
              Loading State (aria-busy)
            </Typography>
            <Button variant="primary" size="md" loading>
              <Button.Icon name="ArrowsClockwise" className="animate-spin" />
              <Button.Label>Loading...</Button.Label>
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
      <Button.Icon name="Plus" />
      <Button.Label>Apply Leave</Button.Label>
    </Button>
  ),
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Button variant="primary">
        <Button.Icon name="Plus" />
        <Button.Label>Primary</Button.Label>
      </Button>
      <Button variant="secondary">
        <Button.Icon name="Filter" />
        <Button.Label>Secondary</Button.Label>
      </Button>
      <Button variant="ghost">
        <Button.Icon name="Heart" />
        <Button.Label>Ghost</Button.Label>
      </Button>
      <Button variant="destructive">
        <Button.Icon name="XCircle" />
        <Button.Label>Destructive</Button.Label>
      </Button>
    </div>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Button size="sm">
        <Button.Icon name="Plus" />
        <Button.Label>Small (36px)</Button.Label>
      </Button>
      <Button size="md">
        <Button.Icon name="Plus" />
        <Button.Label>Medium (44px)</Button.Label>
      </Button>
      <Button size="lg">
        <Button.Icon name="Plus" />
        <Button.Label>Large (52px)</Button.Label>
      </Button>
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-4">
        <Button variant="primary">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="primary" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="primary" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="secondary">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="secondary" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="secondary" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="ghost" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="ghost" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="destructive">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="destructive" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="destructive" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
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
            <Button.Icon name="Plus" />
            <Button.Label>Left Icon</Button.Label>
          </Button>
          <Button variant="primary" size="md">
            <Button.Label>Right Icon</Button.Label>
            <Button.Icon name="ChevronRight" />
          </Button>
          <Button variant="secondary" size="md">
            <Button.Icon name="Search" />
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
            <Button.Icon name="CalendarCheck" />
            <Button.Label>Swipe to Check In</Button.Label>
          </Button>
          <Button variant="secondary" size="md">
            <Button.Icon name="FirstAid" />
            <Button.Label>Apply Medical Leave</Button.Label>
          </Button>
          <Button variant="destructive" size="sm">
            <Button.Icon name="X" />
            <Button.Label>Reject Request</Button.Label>
          </Button>
        </div>
      </div>
    </div>
  ),
}

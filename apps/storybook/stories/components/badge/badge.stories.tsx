import { Badge } from "@krew/ui/components/badge"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"

const meta = {
  title: "Components/Badge",
  component: Badge,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["success", "warning", "danger", "info", "neutral"],
    },
  },
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Badge Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Badge primitive for Web (<code>@krew/ui</code>) adheres to{" "}
          <code>docs/design.md §6 Component 3: Badge</code>. It unifies status
          indicators, activity tags, and metadata chips under a single
          composition-based primitive composed of <code>Badge.Dot</code>,{" "}
          <code>Badge.Label</code>, and <code>Badge.Icon</code>.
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
              1. Unified Indicator Primitive
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Replaces fragmented Chip, Tag, and StatusBadge components with one
              generic, composable standard.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Zero-Color Policy
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Zero arbitrary hex colors. Every semantic variant maps directly to
              frozen design tokens in <code>@krew/ui-shared/tokens</code>,
              guaranteeing ≥ 4.5:1 WCAG AA contrast.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. Flexible Composition
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Compose seamlessly with <code>Badge.Dot</code>,{" "}
              <code>Badge.Label</code>, and <code>Badge.Icon</code> without
              bloated configuration props.
            </Typography>
          </div>
        </div>
      </section>

      {/* Semantic Variants Gallery */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Semantic Variants Matrix
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Success
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Approved, completed, present.
            </Typography>
            <div className="pt-2">
              <Badge variant="success">
                <Badge.Dot />
                <Badge.Label>Approved</Badge.Label>
              </Badge>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Warning
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Pending review, action needed.
            </Typography>
            <div className="pt-2">
              <Badge variant="warning">
                <Badge.Dot />
                <Badge.Label>Pending</Badge.Label>
              </Badge>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Danger
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Rejected, absent, error.
            </Typography>
            <div className="pt-2">
              <Badge variant="danger">
                <Badge.Dot />
                <Badge.Label>Rejected</Badge.Label>
              </Badge>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Info
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Upcoming, scheduled, notice.
            </Typography>
            <div className="pt-2">
              <Badge variant="info">
                <Badge.Dot />
                <Badge.Label>Upcoming</Badge.Label>
              </Badge>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-3">
            <Typography variant="subhead-16" color="text">
              Neutral
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Holiday, general tag, default.
            </Typography>
            <div className="pt-2">
              <Badge variant="neutral">
                <Badge.Dot />
                <Badge.Label>Holiday</Badge.Label>
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* Composition Patterns */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Composition Patterns
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4 space-y-2">
            <Typography variant="subhead-16" color="text">
              Dot + Label
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Ideal for live state and availability status.
            </Typography>
            <div className="pt-2">
              <Badge variant="success">
                <Badge.Dot />
                <Badge.Label>In Office</Badge.Label>
              </Badge>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-2">
            <Typography variant="subhead-16" color="text">
              Icon + Label
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Ideal for categorizing activity with iconography.
            </Typography>
            <div className="pt-2">
              <Badge variant="info">
                <Badge.Icon name="CalendarCheck" />
                <Badge.Label>Interview</Badge.Label>
              </Badge>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-4 space-y-2">
            <Typography variant="subhead-16" color="text">
              Label Only
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Clean metadata tag or count indicator.
            </Typography>
            <div className="pt-2">
              <Badge variant="neutral">
                <Badge.Label>Public Holiday</Badge.Label>
              </Badge>
            </div>
          </div>
        </div>
      </section>
    </div>
  ),
}

export const Default: Story = {
  render: (args) => (
    <div className="p-6">
      <Badge {...args}>
        <Badge.Dot />
        <Badge.Label>Approved</Badge.Label>
      </Badge>
    </div>
  ),
  args: {
    variant: "success",
  },
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-3 p-6 bg-surface rounded-card border border-border">
      <Badge variant="success">
        <Badge.Dot />
        <Badge.Label>Success</Badge.Label>
      </Badge>
      <Badge variant="warning">
        <Badge.Dot />
        <Badge.Label>Warning</Badge.Label>
      </Badge>
      <Badge variant="danger">
        <Badge.Dot />
        <Badge.Label>Danger</Badge.Label>
      </Badge>
      <Badge variant="info">
        <Badge.Dot />
        <Badge.Label>Info</Badge.Label>
      </Badge>
      <Badge variant="neutral">
        <Badge.Dot />
        <Badge.Label>Neutral</Badge.Label>
      </Badge>
    </div>
  ),
}

export const CompositionGallery: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-6 bg-surface rounded-card border border-border">
      <Badge variant="success">
        <Badge.Dot />
        <Badge.Label>Dot + Label</Badge.Label>
      </Badge>
      <Badge variant="info">
        <Badge.Icon name="CalendarCheck" />
        <Badge.Label>Icon + Label</Badge.Label>
      </Badge>
      <Badge variant="warning">
        <Badge.Label>Label Only</Badge.Label>
      </Badge>
      <Badge variant="danger">
        <Badge.Dot />
        <Badge.Icon name="XCircle" />
        <Badge.Label>Dot + Icon + Label</Badge.Label>
      </Badge>
    </div>
  ),
}

export const RealWorldContexts: Story = {
  render: () => (
    <div className="max-w-md space-y-4 p-6 bg-bg">
      {/* Approval List Item Mock */}
      <div className="flex items-center justify-between p-4 bg-surface rounded-card border border-border">
        <div>
          <Typography variant="subhead-16" color="text">
            Rahul Sharma
          </Typography>
          <Typography variant="caption-12" color="text-muted">
            Casual Leave · Oct 28
          </Typography>
        </div>
        <Badge variant="warning">
          <Badge.Dot />
          <Badge.Label>Pending</Badge.Label>
        </Badge>
      </div>

      <div className="flex items-center justify-between p-4 bg-surface rounded-card border border-border">
        <div>
          <Typography variant="subhead-16" color="text">
            Priya Patel
          </Typography>
          <Typography variant="caption-12" color="text-muted">
            Sick Leave · Oct 24
          </Typography>
        </div>
        <Badge variant="success">
          <Badge.Dot />
          <Badge.Label>Approved</Badge.Label>
        </Badge>
      </div>
    </div>
  ),
}

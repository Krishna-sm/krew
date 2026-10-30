import { ICON_SIZES, type IconColor } from "@krew/ui-shared/icon"
import {
  Icon,
  ICON_REGISTRY,
  type IconName,
  type IconProps,
} from "@krew/ui/components/icon"
import { Typography } from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

const ICON_NAMES = Object.keys(ICON_REGISTRY) as IconName[]

function IconsGallery() {
  const sampleColors: Array<{
    label: string
    color: IconColor
    icon: IconName
  }> = [
    {
      label: "Brand",
      color: "brand-text",
      icon: "House",
    },
    {
      label: "Attendance",
      color: "accent-blue",
      icon: "CalendarCheck",
    },
    {
      label: "Leave",
      color: "accent-orange",
      icon: "Umbrella",
    },
    {
      label: "Feedback",
      color: "accent-violet",
      icon: "ChatTeardrop",
    },
    {
      label: "Kudos",
      color: "accent-pink",
      icon: "Heart",
    },
    {
      label: "Approved",
      color: "status-approved",
      icon: "Check",
    },
    {
      label: "Pending",
      color: "status-pending",
      icon: "Clock",
    },
    {
      label: "Rejected",
      color: "status-rejected",
      icon: "X",
    },
  ]

  return (
    <div className="min-h-full space-y-10 bg-bg p-6 text-text">
      <div>
        <Typography variant="display-28" color="text">
          Icon Foundations
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-2">
          Unified Lucide icon registry across web and mobile. Every icon maps a
          design-system identifier with its semantic glyph, action, and
          description.
        </Typography>
      </div>

      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography variant="heading-20" color="text">
            Standard Sizes
          </Typography>
          <Typography
            as="p"
            variant="caption-12"
            color="text-muted"
            className="mt-1"
          >
            Strict design tokens matching docs/design.md §5: sm (20px), md
            (22px), lg (24px).
          </Typography>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(["sm", "md", "lg"] as const).map((size) => (
            <div
              key={size}
              className="flex items-center gap-4 rounded-card border border-border bg-surface p-4"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-button border border-border bg-bg">
                <Icon name="House" size={size} color="brand-text" />
              </div>
              <div>
                <div className="font-mono text-body-14-medium text-text">
                  size="{size}" ({ICON_SIZES[size]}px)
                </div>
                <div className="text-caption-12 text-text-muted">
                  {size === "sm" && "Inline body copy, chips, compact tags"}
                  {size === "md" && "Default for card headers and list rows"}
                  {size === "lg" && "Floating pill bottom nav, primary actions"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography variant="heading-20" color="text">
            Tokenized Colors
          </Typography>
          <Typography
            as="p"
            variant="caption-12"
            color="text-muted"
            className="mt-1"
          >
            Colors map strictly to @krew/ui-shared/tokens names with zero
            hardcoded hex values.
          </Typography>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {sampleColors.map(({ label, color, icon }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-card border border-border bg-surface p-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-button border border-border bg-bg">
                <Icon name={icon} size="md" color={color} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-body-14-medium text-text">
                  {label}
                </div>
                <div className="truncate font-mono text-caption-12 text-text-muted">
                  color="{color}"
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <Typography variant="heading-20" color="text">
            Icon Registry
          </Typography>
          <span className="rounded-chip border border-border bg-surface px-2.5 py-0.5 text-caption-12 font-medium text-text-muted">
            {ICON_NAMES.length} registered icons
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ICON_NAMES.map((name) => {
            const meta = ICON_REGISTRY[name]
            return (
              <div
                key={name}
                data-testid="icon-item"
                data-icon-name={name}
                className="flex gap-4 rounded-card border border-border bg-surface p-4 transition-shadow hover:shadow-sm"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-button border border-border bg-bg">
                  <Icon name={name} size="md" color="text" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-body-14-medium text-brand-text">
                      {name}
                    </span>
                    <span className="rounded border border-border bg-bg px-1.5 py-0.5 text-[11px] font-mono text-text-muted">
                      {meta.glyph}
                    </span>
                  </div>
                  <div className="mt-1 text-caption-12 font-medium text-text">
                    {meta.action}
                  </div>
                  <div className="mt-0.5 text-caption-12 text-text-muted">
                    {meta.description}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

const meta: Meta<typeof Icon> = {
  title: "Foundations/Iconography",
  component: Icon,
  parameters: {
    layout: "fullscreen",
  },
}

export default meta

type Story = StoryObj<typeof Icon>

export const Gallery: Story = {
  render: () => <IconsGallery />,
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll('[data-testid="icon-item"]')
    expect(items.length).toBe(ICON_NAMES.length)
  },
}

export const Interactive: StoryObj<IconProps> = {
  args: {
    name: "House",
    size: "md",
    color: "brand-text",
    strokeWidth: 1.5,
  },
  argTypes: {
    name: {
      control: "select",
      options: ICON_NAMES,
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg", 18, 28, 36],
    },
    color: {
      control: "select",
      options: [
        "text",
        "text-muted",
        "brand-text",
        "brand-strong",
        "accent-blue",
        "accent-orange",
        "accent-violet",
        "accent-pink",
        "status-approved",
        "status-pending",
        "status-rejected",
        "currentColor",
      ],
    },
    strokeWidth: {
      control: { type: "range", min: 1, max: 3, step: 0.25 },
    },
  },
  render: (args) => (
    <div className="flex min-h-48 items-center justify-center p-8">
      <div className="flex h-20 w-20 items-center justify-center rounded-card border border-border bg-surface shadow-sm">
        <Icon {...args} />
      </div>
    </div>
  ),
}

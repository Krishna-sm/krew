import { typography } from "@krew/ui-shared/tokens"
import {
  Typography,
  type TypographyProps,
} from "@krew/ui/components/typography"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

type VariantName = keyof typeof typography

const VARIANT_DESCRIPTIONS: Record<VariantName, string> = {
  "display-28": "Hero metrics, primary dashboard headers, milestone numbers",
  "heading-20": "Section titles, modal headers, card group titles",
  "subhead-16": "Card headings, highlighted row labels, prominent callouts",
  "body-14": "Standard interface body copy, table cell content, descriptions",
  "body-14-medium": "Emphasized body text, form field labels, active tab items",
  "caption-12": "Timestamps, metadata footnotes, secondary badges",
  "caption-12-medium": "Status tags, chip labels, compact counters",
}

function TypographyGallery() {
  const variantEntries = Object.entries(typography) as [
    VariantName,
    (typeof typography)[VariantName],
  ][]

  return (
    <div className="min-h-full space-y-10 bg-bg p-6 text-text">
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Typography Foundations
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2"
        >
          All 7 typography scale variants defined in{" "}
          <code className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs">
            packages/ui-shared/src/tokens/tokens.ts
          </code>
          . Enforced across web and mobile via the{" "}
          <code className="rounded border border-border bg-surface px-1.5 py-0.5 text-xs">
            Typography
          </code>{" "}
          primitive.
        </Typography>
      </div>

      <section className="space-y-4">
        <div className="flex items-center gap-3 border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Type Scale
          </Typography>
          <span className="rounded-chip border border-border bg-surface px-2 py-0.5 text-caption-12 text-text-muted">
            {variantEntries.length} variants
          </span>
        </div>

        <div className="space-y-4">
          {variantEntries.map(([name, spec]) => (
            <div
              key={name}
              data-testid="typography-variant"
              data-variant={name}
              className="rounded-card border border-border bg-surface p-5 transition-shadow hover:shadow-sm"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-body-14-medium text-brand-text">
                    {name}
                  </span>
                  <span className="text-caption-12 text-text-muted">
                    {VARIANT_DESCRIPTIONS[name]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 text-caption-12 font-mono text-text-muted">
                  <span className="rounded border border-border bg-bg px-2 py-0.5">
                    {spec.fontSize}px / {spec.lineHeight}px
                  </span>
                  <span className="rounded border border-border bg-bg px-2 py-0.5">
                    tracking: {spec.letterSpacing}px
                  </span>
                  <span className="rounded border border-border bg-bg px-2 py-0.5">
                    weight: {spec.fontWeight}
                  </span>
                  <span className="rounded border border-border bg-bg px-2 py-0.5">
                    {spec.nativeFontFamily}
                  </span>
                </div>
              </div>

              <div className="mt-4">
                <Typography variant={name} color="text">
                  The quick brown fox jumps over the lazy dog
                </Typography>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Token Colors
          </Typography>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="text">
              Primary Text
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              color="text"
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="text-muted">
              Muted Secondary
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              color="text-muted"
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              Brand Accent
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              color="brand-text"
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="status-approved">
              Status Approved
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              color="status-approved"
            </Typography>
          </div>
        </div>
      </section>
    </div>
  )
}

const meta: Meta<typeof Typography> = {
  title: "Foundations/Typography",
  component: Typography,
  parameters: {
    layout: "fullscreen",
  },
}

export default meta

type Story = StoryObj<typeof Typography>

export const Scale: Story = {
  render: () => <TypographyGallery />,
  play: async ({ canvasElement }) => {
    const items = canvasElement.querySelectorAll(
      '[data-testid="typography-variant"]'
    )
    expect(items.length).toBe(Object.keys(typography).length)
  },
}

export const Interactive: StoryObj<TypographyProps<"p">> = {
  args: {
    variant: "display-28",
    color: "brand-text",
    children: "Previewing Typography Primitive",
  },
  argTypes: {
    variant: {
      control: "select",
      options: Object.keys(typography),
    },
    color: {
      control: "select",
      options: [
        "text",
        "text-muted",
        "brand",
        "brand-text",
        "brand-strong",
        "status-approved",
        "status-pending",
        "status-rejected",
      ],
    },
    as: {
      control: "select",
      options: ["h1", "h2", "h3", "h4", "p", "span", "div"],
    },
  },
  render: (args) => (
    <div className="p-8">
      <Typography {...args} />
    </div>
  ),
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { Badge } from "../badge"
import { Button } from "../button"
import { Icon } from "../icon"
import { Typography } from "../typography"
import { Card } from "./card"

const meta = {
  title: "Components/Card",
  component: Card,
  parameters: {
    layout: "padded",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["base", "highlight"],
    },
    padding: {
      control: "select",
      options: ["none", "sm", "md", "lg"],
    },
  },
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

/** The Card root around the `<h3>` Card.Title named `title`. */
function cardFor(canvas: ReturnType<typeof within>, title: string) {
  const heading = canvas.getByRole("heading", { level: 3, name: title })
  return heading.closest(".rounded-card.flex-col") as HTMLElement
}

/** Borders over shadows: every card has a 1px border and no shadow. */
async function expectCardSurface(card: HTMLElement) {
  const style = getComputedStyle(card)
  await expect(style.borderTopWidth).toBe("1px")
  await expect(style.boxShadow).toBe("none")
}

export const Documentation: Story = {
  render: () => (
    <div className="mx-auto max-w-5xl space-y-10 bg-bg p-8 text-text">
      {/* Title & Introduction */}
      <div>
        <Typography as="h1" variant="display-28" color="text">
          Card Primitive Documentation
        </Typography>
        <Typography
          as="p"
          variant="body-14"
          color="text-muted"
          className="mt-2 max-w-3xl leading-relaxed"
        >
          The Card primitive for Web (<code>@krew/ui</code>) adheres to{" "}
          <code>docs/design.md §6 Component 5: Card & Bento Grid Tiles</code>.
          It serves as the primary surface container across screens and
          dashboards, enforcing the design system's{" "}
          <strong>borders over shadows</strong> rule (§4.3) and strict design
          token mappings.
        </Typography>
      </div>

      {/* Core Principles */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Core Principles
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              1. Composition Architecture
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Compound components (<code>Card.Header</code>,{" "}
              <code>Card.Title</code>, <code>Card.Description</code>,{" "}
              <code>Card.Content</code>, <code>Card.Footer</code>) provide
              modular flexibility.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              2. Borders Over Shadows
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              Per design spec §4.3, screen surfaces strictly avoid box-shadows.
              Crisp 1px borders define structure with calm restraint.
            </Typography>
          </div>
          <div className="rounded-card border border-border bg-surface p-4">
            <Typography variant="body-14-medium" color="brand-text">
              3. Zero Hardcoded Colors
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="mt-1"
            >
              All styles map directly to <code>@krew/ui-shared/tokens</code> via
              Tailwind utilities (<code>bg-surface</code>,{" "}
              <code>bg-brand-soft</code>, <code>border-border</code>,{" "}
              <code>border-brand/30</code>).
            </Typography>
          </div>
        </div>
      </section>

      {/* Variants Showcase */}
      <section className="space-y-4">
        <div className="border-b border-border pb-2">
          <Typography as="h2" variant="heading-20" color="text">
            Variants Matrix
          </Typography>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card variant="base">
            <Card.Header>
              <div className="flex items-center justify-between">
                <Card.Title>Base Card</Card.Title>
                <Badge variant="neutral">
                  <Badge.Label>Default</Badge.Label>
                </Badge>
              </div>
              <Card.Description>
                Surface background with 1px border-border and 16px radius.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <Typography variant="body-14" color="text-muted">
                Used for standard bento tiles, list items, and feature
                containers.
              </Typography>
            </Card.Content>
            <Card.Footer>
              <Button variant="secondary" size="sm">
                Secondary Action
              </Button>
            </Card.Footer>
          </Card>

          <Card variant="highlight">
            <Card.Header>
              <div className="flex items-center justify-between">
                <Card.Title>Highlight Card</Card.Title>
                <Badge variant="success">
                  <Badge.Label>Active</Badge.Label>
                </Badge>
              </div>
              <Card.Description>
                Brand-soft background with 1px border-brand/30 and 16px radius.
              </Card.Description>
            </Card.Header>
            <Card.Content>
              <Typography variant="body-14" color="text">
                Used for hero callouts, active status cards, and accented bento
                tiles.
              </Typography>
            </Card.Content>
            <Card.Footer>
              <Button variant="primary" size="sm">
                Primary Action
              </Button>
            </Card.Footer>
          </Card>
        </div>
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 1,
        name: "Card Primitive Documentation",
      })
    ).toBeVisible()
    const base = cardFor(canvas, "Base Card")
    const highlight = cardFor(canvas, "Highlight Card")
    await expectCardSurface(base)
    await expectCardSurface(highlight)
    await expect(getComputedStyle(base).backgroundColor).not.toBe(
      getComputedStyle(highlight).backgroundColor
    )
    await expect(
      within(base).getByRole("button", { name: "Secondary Action" })
    ).toBeEnabled()
    await expect(
      within(highlight).getByRole("button", { name: "Primary Action" })
    ).toBeEnabled()
  },
}

export const Default: Story = {
  render: (args) => (
    <div className="max-w-md p-6">
      <Card {...args}>
        <Card.Header>
          <Card.Title>Upcoming Leave</Card.Title>
          <Card.Description>Your scheduled time off</Card.Description>
        </Card.Header>
        <Card.Content>
          <div className="flex items-center justify-between rounded-button bg-bg p-3">
            <div>
              <Typography variant="body-14-medium" color="text">
                Casual Leave
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                Oct 28 - Oct 29 · 2 Days
              </Typography>
            </div>
            <Badge variant="warning">
              <Badge.Dot />
              <Badge.Label>Pending</Badge.Label>
            </Badge>
          </div>
        </Card.Content>
        <Card.Footer>
          <Button variant="ghost" size="sm">
            View details
          </Button>
        </Card.Footer>
      </Card>
    </div>
  ),
  args: {
    variant: "base",
    padding: "md",
  },
  play: async ({ canvas }) => {
    const card = cardFor(canvas, "Upcoming Leave")
    await expectCardSurface(card)
    await expect(getComputedStyle(card).paddingTop).toBe("16px")
    await expect(
      within(card).getByText("Your scheduled time off")
    ).toBeVisible()
    await expect(within(card).getByText("Pending")).toBeVisible()
    await expect(
      within(card).getByRole("button", { name: "View details" })
    ).toBeEnabled()
  },
}

export const HighlightVariant: Story = {
  render: () => (
    <div className="max-w-md p-6">
      <Card variant="highlight">
        <Card.Header>
          <div className="flex items-center justify-between">
            <Card.Title>Shift Active</Card.Title>
            <Badge variant="success">
              <Badge.Dot />
              <Badge.Label>In Office</Badge.Label>
            </Badge>
          </div>
          <Card.Description>Checked in at 09:14 AM</Card.Description>
        </Card.Header>
        <Card.Content>
          <Typography as="p" variant="display-28" color="text">
            4h 22m
          </Typography>
          <Typography variant="caption-12" color="text-muted" className="mt-1">
            Target 8h · Shift ends 05:30 PM
          </Typography>
        </Card.Content>
        <Card.Footer>
          <Button variant="primary" size="sm">
            Take Break
          </Button>
        </Card.Footer>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const card = cardFor(canvas, "Shift Active")
    await expectCardSurface(card)
    await expect(getComputedStyle(card).backgroundColor).not.toBe(
      getComputedStyle(card.parentElement!).backgroundColor
    )
    await expect(within(card).getByText("4h 22m")).toBeVisible()
    await expect(
      within(card).getByRole("button", { name: "Take Break" })
    ).toBeEnabled()
  },
}

export const BentoGridShowcase: Story = {
  render: () => (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-4">
        <Typography as="h2" variant="heading-20" color="text">
          Bento Grid Layout (§6.5)
        </Typography>
        <Typography
          as="p"
          variant="caption-12"
          color="text-muted"
          className="mt-1"
        >
          Bento tiles composed using the Card primitive.
        </Typography>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Small Tile 1:1 - Holiday */}
        <Card variant="base" className="aspect-square justify-between">
          <Card.Header>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-button bg-accent-blue-soft">
                <Icon name="CalendarCheck" size="md" color="accent-blue" />
              </div>
              <Badge variant="neutral">
                <Badge.Label>Upcoming</Badge.Label>
              </Badge>
            </div>
            <Card.Title variant="subhead-16" className="mt-2">
              Diwali Holiday
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <Typography as="p" variant="display-28" color="text">
              Nov 01
            </Typography>
            <Card.Description>Friday · Public Holiday</Card.Description>
          </Card.Content>
        </Card>

        {/* Small Tile 1:1 - Leave Balance */}
        <Card variant="base" className="aspect-square justify-between">
          <Card.Header>
            <div className="flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-button bg-accent-orange-soft">
                <Icon name="Umbrella" size="md" color="accent-orange" />
              </div>
              <Badge variant="success">
                <Badge.Label>Available</Badge.Label>
              </Badge>
            </div>
            <Card.Title variant="subhead-16" className="mt-2">
              Casual Leave
            </Card.Title>
          </Card.Header>
          <Card.Content>
            <Typography as="p" variant="display-28" color="text">
              4
            </Typography>
            <Card.Description>days left of 10</Card.Description>
          </Card.Content>
        </Card>

        {/* Tall Tile 1:2 */}
        <Card variant="highlight" className="row-span-2 justify-between">
          <Card.Header>
            <div className="flex items-center justify-between">
              <Card.Title variant="heading-20">Team Space</Card.Title>
              <Badge variant="info">
                <Badge.Label>Live</Badge.Label>
              </Badge>
            </div>
            <Card.Description>Today's Attendance Overview</Card.Description>
          </Card.Header>
          <Card.Content className="space-y-4">
            <div className="rounded-button border border-border bg-surface p-3">
              <Typography variant="caption-12" color="text-muted">
                Checked In
              </Typography>
              <Typography as="p" variant="heading-20" color="text">
                24 / 28
              </Typography>
            </div>
            <div className="rounded-button border border-border bg-surface p-3">
              <Typography variant="caption-12" color="text-muted">
                On Leave
              </Typography>
              <Typography
                as="p"
                variant="heading-20"
                color="accent-orange-text"
              >
                3
              </Typography>
            </div>
            <div className="rounded-button border border-border bg-surface p-3">
              <Typography variant="caption-12" color="text-muted">
                Remote
              </Typography>
              <Typography as="p" variant="heading-20" color="brand-text">
                1
              </Typography>
            </div>
          </Card.Content>
          <Card.Footer>
            <Button variant="ghost" size="sm" className="w-full justify-center">
              View Directory →
            </Button>
          </Card.Footer>
        </Card>

        {/* Wide Tile 2:1 */}
        <Card variant="base" className="justify-between md:col-span-2">
          <Card.Header>
            <div className="flex items-center justify-between">
              <div>
                <Card.Title>Weekly Working Hours</Card.Title>
                <Card.Description>
                  Target: 40 hrs · Current: 32.5 hrs
                </Card.Description>
              </div>
              <Badge variant="success">
                <Badge.Dot />
                <Badge.Label>On Track</Badge.Label>
              </Badge>
            </div>
          </Card.Header>
          <Card.Content>
            <div className="h-3 w-full overflow-hidden rounded-chip border border-border bg-bg">
              <div
                className="h-full rounded-chip bg-brand"
                style={{ width: "81%" }}
              />
            </div>
          </Card.Content>
          <Card.Footer>
            <Typography variant="caption-12" color="text-muted">
              Last updated 10 minutes ago
            </Typography>
          </Card.Footer>
        </Card>
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const tiles = [
      "Diwali Holiday",
      "Casual Leave",
      "Team Space",
      "Weekly Working Hours",
    ].map((title) => cardFor(canvas, title))
    for (const tile of tiles) await expectCardSurface(tile)

    const [holiday, , team, hours] = tiles.map((tile) =>
      tile.getBoundingClientRect()
    )
    // 1:1 tiles are square, the tall tile spans two rows, the wide tile two columns.
    await expect(Math.abs(holiday!.width - holiday!.height)).toBeLessThan(1)
    await expect(team!.height).toBeGreaterThan(holiday!.height)
    await expect(hours!.width).toBeGreaterThan(holiday!.width)
    await expect(
      within(tiles[2]!).getByRole("button", { name: "View Directory →" })
    ).toBeEnabled()
  },
}

export const PaddingScale: Story = {
  render: () => (
    <div className="grid grid-cols-1 gap-6 bg-bg p-6 md:grid-cols-4">
      <Card padding="none">
        <div className="bg-accent-blue-soft p-4">
          <Typography variant="body-14-medium" color="accent-blue-text">
            Flush Header
          </Typography>
        </div>
        <div className="p-4">
          <Card.Title variant="subhead-16">padding="none"</Card.Title>
          <Card.Description>Zero container padding (p-0)</Card.Description>
        </div>
      </Card>

      <Card padding="sm">
        <Card.Header>
          <Card.Title variant="subhead-16">padding="sm"</Card.Title>
          <Card.Description>12px compact padding (p-3)</Card.Description>
        </Card.Header>
        <Card.Content>
          <Typography variant="caption-12" color="text-muted">
            Used for tight widgets.
          </Typography>
        </Card.Content>
      </Card>

      <Card padding="md">
        <Card.Header>
          <Card.Title variant="subhead-16">padding="md"</Card.Title>
          <Card.Description>16px standard padding (p-4)</Card.Description>
        </Card.Header>
        <Card.Content>
          <Typography variant="caption-12" color="text-muted">
            Default design spec §6.5.
          </Typography>
        </Card.Content>
      </Card>

      <Card padding="lg">
        <Card.Header>
          <Card.Title variant="subhead-16">padding="lg"</Card.Title>
          <Card.Description>20px hero padding (p-5)</Card.Description>
        </Card.Header>
        <Card.Content>
          <Typography variant="caption-12" color="text-muted">
            Hero punch card §6.6.
          </Typography>
        </Card.Content>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const padding = {
      none: "0px",
      sm: "12px",
      md: "16px",
      lg: "20px",
    }
    for (const [name, px] of Object.entries(padding)) {
      const card = cardFor(canvas, `padding="${name}"`)
      await expectCardSurface(card)
      await expect(getComputedStyle(card).paddingTop).toBe(px)
    }
  },
}

export const RealWorldContexts: Story = {
  render: () => (
    <div className="max-w-xl space-y-6 bg-bg p-6">
      {/* Leave Approval Card */}
      <Card variant="base">
        <Card.Header>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-button bg-accent-orange-soft">
                <Typography variant="body-14-medium" color="accent-orange-text">
                  RS
                </Typography>
              </div>
              <div>
                <Card.Title variant="subhead-16">Rahul Sharma</Card.Title>
                <Card.Description>
                  Casual Leave · Oct 28 - Oct 29
                </Card.Description>
              </div>
            </div>
            <Badge variant="warning">
              <Badge.Dot />
              <Badge.Label>Pending</Badge.Label>
            </Badge>
          </div>
        </Card.Header>
        <Card.Content>
          <Typography variant="body-14" color="text-muted">
            "Family function in Jaipur. All pending code reviews completed."
          </Typography>
        </Card.Content>
        <Card.Footer className="justify-end">
          <Button variant="secondary" size="sm">
            Reject
          </Button>
          <Button variant="primary" size="sm">
            Approve
          </Button>
        </Card.Footer>
      </Card>

      {/* Hero Punch Card Preview */}
      <Card variant="base" padding="lg">
        <Card.Header>
          <div className="flex items-center justify-between">
            <Badge variant="success">
              <Badge.Dot />
              <Badge.Label>In Office · 184m away</Badge.Label>
            </Badge>
            <Typography variant="caption-12-medium" color="text-muted">
              Mon, Oct 26
            </Typography>
          </div>
        </Card.Header>
        <Card.Content className="py-2">
          <Typography as="p" variant="display-28" color="text">
            4h 22m
          </Typography>
          <Typography variant="body-14" color="text-muted" className="mt-1">
            Checked in at 09:14 AM • Target 8h
          </Typography>
        </Card.Content>
        <Card.Footer>
          <Button variant="primary" size="md" className="w-full justify-center">
            Swipe to check out
          </Button>
        </Card.Footer>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    const approval = cardFor(canvas, "Rahul Sharma")
    await expectCardSurface(approval)
    await expect(within(approval).getByText("Pending")).toBeVisible()
    const actions = within(approval).getAllByRole("button")
    await expect(actions.map((button) => button.textContent)).toEqual([
      "Reject",
      "Approve",
    ])

    const checkOut = canvas.getByRole("button", { name: "Swipe to check out" })
    const punchCard = checkOut.closest<HTMLElement>(".rounded-card.flex-col")!
    await expectCardSurface(punchCard)
    await expect(getComputedStyle(punchCard).paddingTop).toBe("20px")
    // The full-width action fills the card's content box.
    await expect(checkOut.getBoundingClientRect().width).toBeCloseTo(
      punchCard.clientWidth - 40,
      0
    )
  },
}

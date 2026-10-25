import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"
import { Badge } from "./badge"
import { Button } from "./button"
import { Card } from "./card"
import { Icon } from "./icon"
import { Typography } from "./typography"

const meta = {
  title: "Components/Card",
  component: Card,
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

function CardDocumentationScreen() {
  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Card Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 5: Card & Bento Grid Tiles.
          Composition-based container enforcing 1px subtle borders over heavy
          shadows (§4.3) and strict design token mappings.
        </Typography>
      </View>

      {/* Core Principles */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-3">
          <View className="rounded-card border border-border bg-surface p-3 gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              1. Composition Architecture
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Card.Header, Card.Title, Card.Description, Card.Content, and
              Card.Footer provide flexible modular layout rhythm.
            </Typography>
          </View>

          <View className="rounded-card border border-border bg-surface p-3 gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. Borders Over Shadows
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Strictly zero box-shadows on surfaces per design spec §4.3. Calm
              1px borders provide crisp definition.
            </Typography>
          </View>

          <View className="rounded-card border border-border bg-surface p-3 gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. Zero Hardcoded Colors
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Resolves directly from @krew/tokens via NativeWind utilities
              (bg-surface, bg-brand-soft, border-border, border-brand/30).
            </Typography>
          </View>
        </View>
      </View>

      {/* Variants Showcase */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Variants
          </Typography>
        </View>

        <View className="gap-4">
          <Card variant="base">
            <Card.Header>
              <View className="flex-row items-center justify-between">
                <Card.Title>Base Card</Card.Title>
                <Badge variant="neutral" label="Default" />
              </View>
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
                <Button.Label>Secondary Action</Button.Label>
              </Button>
            </Card.Footer>
          </Card>

          <Card variant="highlight">
            <Card.Header>
              <View className="flex-row items-center justify-between">
                <Card.Title>Highlight Card</Card.Title>
                <Badge variant="success" dot label="Active" />
              </View>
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
                <Button.Label>Primary Action</Button.Label>
              </Button>
            </Card.Footer>
          </Card>
        </View>
      </View>

      {/* Padding Scale */}
      <View className="mb-6">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Padding Scale
          </Typography>
        </View>

        <View className="gap-3">
          <Card padding="none">
            <View className="bg-module-attendance-soft p-3">
              <Typography variant="body-14-medium" color="module-attendance">
                Flush Top Header
              </Typography>
            </View>
            <View className="p-3">
              <Card.Title variant="subhead-16">padding="none"</Card.Title>
              <Card.Description>Zero padding container (p-0)</Card.Description>
            </View>
          </Card>

          <Card padding="sm">
            <Card.Header>
              <Card.Title variant="subhead-16">padding="sm"</Card.Title>
              <Card.Description>12px compact padding (p-3)</Card.Description>
            </Card.Header>
          </Card>

          <Card padding="md">
            <Card.Header>
              <Card.Title variant="subhead-16">padding="md"</Card.Title>
              <Card.Description>
                16px standard padding (p-4, default)
              </Card.Description>
            </Card.Header>
          </Card>

          <Card padding="lg">
            <Card.Header>
              <Card.Title variant="subhead-16">padding="lg"</Card.Title>
              <Card.Description>20px hero punch padding (p-5)</Card.Description>
            </Card.Header>
          </Card>
        </View>
      </View>
    </ScrollView>
  )
}

export const Documentation: Story = {
  render: () => <CardDocumentationScreen />,
}

export const Default: Story = {
  render: () => (
    <View className="flex-1 bg-bg p-4 justify-center">
      <Card variant="base">
        <Card.Header>
          <Card.Title>Upcoming Leave</Card.Title>
          <Card.Description>Your scheduled time off</Card.Description>
        </Card.Header>
        <Card.Content>
          <View className="flex-row items-center justify-between rounded-button bg-bg p-3">
            <View>
              <Typography variant="body-14-medium" color="text">
                Casual Leave
              </Typography>
              <Typography variant="caption-12" color="text-muted">
                Oct 28 - Oct 29 · 2 Days
              </Typography>
            </View>
            <Badge variant="warning" dot label="Pending" />
          </View>
        </Card.Content>
        <Card.Footer>
          <Button variant="ghost" size="sm">
            <Button.Label>View details</Button.Label>
          </Button>
        </Card.Footer>
      </Card>
    </View>
  ),
}

export const HighlightVariant: Story = {
  render: () => (
    <View className="flex-1 bg-bg p-4 justify-center">
      <Card variant="highlight">
        <Card.Header>
          <View className="flex-row items-center justify-between">
            <Card.Title>Shift Active</Card.Title>
            <Badge variant="success" dot label="In Office" />
          </View>
          <Card.Description>Checked in at 09:14 AM</Card.Description>
        </Card.Header>
        <Card.Content>
          <Typography variant="display-28" color="text">
            4h 22m
          </Typography>
          <Typography variant="caption-12" color="text-muted" className="mt-1">
            Target 8h · Shift ends 05:30 PM
          </Typography>
        </Card.Content>
        <Card.Footer>
          <Button variant="primary" size="sm">
            <Button.Label>Take Break</Button.Label>
          </Button>
        </Card.Footer>
      </Card>
    </View>
  ),
}

export const BentoGrid: Story = {
  render: () => (
    <ScrollView className="flex-1 bg-bg p-4">
      <View className="mb-4">
        <Typography variant="heading-20" color="text">
          Bento Grid Layout (§6.5)
        </Typography>
        <Typography variant="caption-12" color="text-muted">
          Mobile bento tiles using the Card primitive
        </Typography>
      </View>

      <View className="gap-3">
        {/* Row of 2 Small Tiles (1:1 Ratio) */}
        <View className="flex-row gap-3">
          <Card variant="base" className="flex-1 justify-between min-h-[140px]">
            <Card.Header>
              <View className="flex-row items-center justify-between">
                <View className="h-9 w-9 items-center justify-center rounded-button bg-module-attendance-soft">
                  <Icon
                    name="CalendarCheck"
                    size="sm"
                    color="module-attendance"
                  />
                </View>
                <Badge variant="neutral" label="Nov 01" />
              </View>
              <Card.Title variant="subhead-16" className="mt-1">
                Holiday
              </Card.Title>
            </Card.Header>
            <Card.Content>
              <Typography variant="display-28" color="text">
                Diwali
              </Typography>
              <Card.Description>Friday · Public</Card.Description>
            </Card.Content>
          </Card>

          <Card variant="base" className="flex-1 justify-between min-h-[140px]">
            <Card.Header>
              <View className="flex-row items-center justify-between">
                <View className="h-9 w-9 items-center justify-center rounded-button bg-module-leave-soft">
                  <Icon name="Umbrella" size="sm" color="module-leave" />
                </View>
                <Badge variant="success" label="Active" />
              </View>
              <Card.Title variant="subhead-16" className="mt-1">
                Casual Leave
              </Card.Title>
            </Card.Header>
            <Card.Content>
              <Typography variant="display-28" color="text">
                4
              </Typography>
              <Card.Description>days left of 10</Card.Description>
            </Card.Content>
          </Card>
        </View>

        {/* Wide Tile 2:1 */}
        <Card variant="base">
          <Card.Header>
            <View className="flex-row items-center justify-between">
              <View>
                <Card.Title>Weekly Working Hours</Card.Title>
                <Card.Description>
                  Target: 40 hrs · Current: 32.5 hrs
                </Card.Description>
              </View>
              <Badge variant="success" dot label="81%" />
            </View>
          </Card.Header>
          <Card.Content>
            <View className="h-3 w-full rounded-chip bg-bg border border-border overflow-hidden">
              <View
                className="h-full rounded-chip bg-brand"
                style={{ width: "81%" }}
              />
            </View>
          </Card.Content>
          <Card.Footer>
            <Typography variant="caption-12" color="text-muted">
              Last updated 10 minutes ago
            </Typography>
          </Card.Footer>
        </Card>
      </View>
    </ScrollView>
  ),
}

export const RealWorldContexts: Story = {
  render: () => (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ gap: 16 }}
    >
      {/* Leave Approval Queue Item */}
      <Card variant="base">
        <Card.Header>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <View className="h-9 w-9 items-center justify-center rounded-button bg-module-leave-soft">
                <Typography variant="body-14-medium" color="module-leave">
                  RS
                </Typography>
              </View>
              <View>
                <Card.Title variant="subhead-16">Rahul Sharma</Card.Title>
                <Card.Description>
                  Casual Leave · Oct 28 - Oct 29
                </Card.Description>
              </View>
            </View>
            <Badge variant="warning" dot label="Pending" />
          </View>
        </Card.Header>
        <Card.Content>
          <Typography variant="body-14" color="text-muted">
            "Family function in Jaipur. All pending code reviews completed."
          </Typography>
        </Card.Content>
        <Card.Footer className="justify-end">
          <Button variant="secondary" size="sm">
            <Button.Label>Reject</Button.Label>
          </Button>
          <Button variant="primary" size="sm">
            <Button.Label>Approve</Button.Label>
          </Button>
        </Card.Footer>
      </Card>

      {/* Hero Punch Card Preview */}
      <Card variant="base" padding="lg">
        <Card.Header>
          <View className="flex-row items-center justify-between">
            <Badge variant="success" dot label="In Office · 184m away" />
            <Typography variant="caption-12-medium" color="text-muted">
              Mon, Oct 26
            </Typography>
          </View>
        </Card.Header>
        <Card.Content className="py-2">
          <Typography variant="display-28" color="text">
            4h 22m
          </Typography>
          <Typography variant="body-14" color="text-muted" className="mt-1">
            Checked in at 09:14 AM • Target 8h
          </Typography>
        </Card.Content>
        <Card.Footer>
          <Button variant="primary" size="md" className="w-full justify-center">
            <Button.Label>Swipe to check out</Button.Label>
          </Button>
        </Card.Footer>
      </Card>
    </ScrollView>
  ),
}

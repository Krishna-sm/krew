import type { BadgeVariant } from "@krew/ui-shared/badge"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { Badge } from "./badge"
import { Typography } from "./typography"

const meta = {
  title: "Components/Badge",
  component: Badge,
} satisfies Meta<typeof Badge>

export default meta
type Story = StoryObj<typeof meta>

function BadgeDocumentationScreen() {
  const semanticVariants: BadgeVariant[] = [
    "success",
    "warning",
    "danger",
    "info",
    "neutral",
  ]

  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Badge Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 3: Badge. Unified indicator
          primitive for status indicators, activity badges, and metadata tags.
        </Typography>
      </View>

      {/* Architecture & Principles */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Core Principles
          </Typography>
        </View>

        <View className="gap-4">
          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              1. Unified Indicator Primitive
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Unifies chips, status tags, and calendar activity indicators under
              a single composable primitive.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Zero-Color Policy
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Zero hardcoded colors. Every semantic variant maps directly to
              frozen design tokens in @krew/ui-shared/tokens, guaranteeing ≥
              4.5:1 WCAG AA contrast.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. Flexible Composition & Convenience Props
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Supports composable subcomponents (Badge.Dot, Badge.Label,
              Badge.Icon) as well as direct props (dot, icon, label).
            </Typography>
          </View>
        </View>
      </View>

      {/* Semantic Variants Matrix */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Semantic Variants Matrix
          </Typography>
        </View>

        <View className="gap-3">
          {semanticVariants.map((variant) => (
            <View
              key={variant}
              className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3"
            >
              <Typography variant="body-14-medium" color="text">
                {variant.toUpperCase()}
              </Typography>
              <Badge variant={variant} dot label={variant} />
            </View>
          ))}
        </View>
      </View>

      {/* Composition Gallery */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Composition Gallery
          </Typography>
        </View>

        <View className="gap-3">
          <View className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14" color="text-muted">
              Dot + Label
            </Typography>
            <Badge variant="success">
              <Badge.Dot />
              <Badge.Label>In Office</Badge.Label>
            </Badge>
          </View>

          <View className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14" color="text-muted">
              Icon + Label
            </Typography>
            <Badge variant="info">
              <Badge.Icon name="CalendarCheck" />
              <Badge.Label>Upcoming Review</Badge.Label>
            </Badge>
          </View>

          <View className="flex-row items-center justify-between rounded-card border border-border bg-surface p-3">
            <Typography variant="body-14" color="text-muted">
              Label Only
            </Typography>
            <Badge variant="neutral">
              <Badge.Label>Public Holiday</Badge.Label>
            </Badge>
          </View>
        </View>
      </View>

      {/* Real-World Context Mock */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Approval Queue Card Mock
          </Typography>
        </View>

        <View className="gap-3">
          <View className="rounded-card border border-border bg-surface p-4">
            <View className="flex-row items-center justify-between">
              <View>
                <Typography variant="subhead-16" color="text">
                  Rahul Sharma
                </Typography>
                <Typography variant="caption-12" color="text-muted">
                  Casual Leave · 2 Days · Mon, Oct 26
                </Typography>
              </View>
              <Badge variant="warning" dot label="Pending" />
            </View>
          </View>

          <View className="rounded-card border border-border bg-surface p-4">
            <View className="flex-row items-center justify-between">
              <View>
                <Typography variant="subhead-16" color="text">
                  Priya Patel
                </Typography>
                <Typography variant="caption-12" color="text-muted">
                  Sick Leave · 1 Day · Thu, Oct 22
                </Typography>
              </View>
              <Badge variant="success" dot label="Approved" />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <BadgeDocumentationScreen />,
}

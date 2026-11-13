import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { BRAND } from "../../../../apps/mobile/lib/brand"
import { Badge } from "../components/badge"
import { Image } from "../components/image"
import { Typography } from "../components/typography"

const FOUNDATIONS = [
  {
    title: "Brand & Logo",
    storyId: "foundations-brand--ios-app-icon",
    description:
      "Wordmark variants, check-in mark geometry, app icons, and adaptive layers.",
    tag: "Assets",
  },
  {
    title: "Typography Scale",
    storyId: "foundations-typography--default",
    description:
      "Geist typeface scale from Display 28 to Caption 12 with letter spacing.",
    tag: "Scale",
  },
  {
    title: "Iconography Registry",
    storyId: "foundations-iconography--default",
    description:
      "Curated Lucide Native icons configured with consistent stroke weights.",
    tag: "Icons",
  },
] as const

const MODULES = [
  {
    title: "Attendance & Time",
    description:
      "Fast daily check-ins, automated status verification, and work shift tracking.",
  },
  {
    title: "Leave & Time-Off",
    description:
      "Structured leave requests, balance tracking, holiday calendar integration, and approvals.",
  },
  {
    title: "Peer Recognition & Kudos",
    description:
      "Celebrate achievements, appreciate teammates, and reinforce shared values.",
  },
] as const

function WelcomeScreen() {
  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 48 }}
    >
      {/* Hero Header */}
      <View className="mb-6 rounded-2xl border border-border bg-surface p-5">
        <View className="mb-3 flex-row items-center gap-3">
          <Image
            src={BRAND.icon}
            alt={`${BRAND.name} logo`}
            width={44}
            height={44}
            radius="button"
            placeholder={null}
          />
          <View className="flex-1">
            <View className="mb-1 flex-row">
              <Badge variant="success">
                <Badge.Dot />
                <Badge.Label>Design System</Badge.Label>
              </Badge>
            </View>
            <Typography variant="heading-20" className="text-text">
              Welcome to Krew
            </Typography>
          </View>
        </View>

        <Typography variant="body-14" className="leading-5 text-text-muted">
          Internal team operating system. Native mobile component workbench
          enforcing semantic design tokens, fluid spring interactions, and touch
          accessibility across iOS and Android.
        </Typography>
      </View>

      {/* The Application */}
      <View className="mb-6">
        <Typography variant="subhead-16" className="mb-1 text-text">
          The Application
        </Typography>
        <Typography variant="caption-12" className="mb-3 text-text-muted">
          Key modules powering daily organizational operations
        </Typography>

        <View className="gap-2.5">
          {MODULES.map((m) => (
            <View
              key={m.title}
              className="rounded-xl border border-border bg-surface p-3.5"
            >
              <Typography variant="body-14-medium" className="mb-1 text-text">
                {m.title}
              </Typography>
              <Typography
                variant="caption-12"
                className="leading-4 text-text-muted"
              >
                {m.description}
              </Typography>
            </View>
          ))}
        </View>
      </View>

      {/* The Design System */}
      <View className="mb-6">
        <Typography variant="subhead-16" className="mb-1 text-text">
          The Design System
        </Typography>
        <Typography variant="caption-12" className="mb-3 text-text-muted">
          Unified multi-platform component architecture
        </Typography>

        <View className="gap-2.5">
          <View className="rounded-xl border border-border bg-surface p-3.5">
            <View className="mb-1 flex-row items-center justify-between">
              <Typography variant="body-14-medium" className="text-text">
                Shared Tokens
              </Typography>
              <Typography
                variant="caption-12"
                className="font-medium text-brand"
              >
                Single Source of Truth
              </Typography>
            </View>
            <Typography
              variant="caption-12"
              className="leading-4 text-text-muted"
            >
              Central design token registry in TypeScript defining typography
              scales, radii, and spring curves across all platforms.
            </Typography>
          </View>

          <View className="rounded-xl border border-border bg-surface p-3.5">
            <View className="mb-1 flex-row items-center justify-between">
              <Typography variant="body-14-medium" className="text-text">
                Native Components
              </Typography>
              <Typography
                variant="caption-12"
                className="font-medium text-brand"
              >
                Mobile Primitives
              </Typography>
            </View>
            <Typography
              variant="caption-12"
              className="leading-4 text-text-muted"
            >
              High-performance primitives featuring gesture sheets, attendance
              check-in, and fluid interactions for on-the-go teams.
            </Typography>
          </View>
        </View>
      </View>

      {/* Foundations Index */}
      <View className="mb-6">
        <Typography variant="subhead-16" className="mb-1 text-text">
          Foundations Index
        </Typography>
        <Typography variant="caption-12" className="mb-3 text-text-muted">
          Explore design system fundamentals and guidelines
        </Typography>

        <View className="gap-2.5">
          {FOUNDATIONS.map((f) => (
            <View
              key={f.title}
              className="rounded-xl border border-border bg-surface p-3.5"
            >
              <View className="mb-1 flex-row items-center justify-between">
                <Typography variant="body-14-medium" className="text-text">
                  {f.title}
                </Typography>
                <View className="rounded-full bg-brand-soft px-2 py-0.5">
                  <Typography
                    variant="caption-12"
                    className="font-medium text-brand"
                  >
                    {f.tag}
                  </Typography>
                </View>
              </View>
              <Typography
                variant="caption-12"
                className="leading-4 text-text-muted"
              >
                {f.description}
              </Typography>
            </View>
          ))}
        </View>
      </View>

      {/* Components Overview */}
      <View className="mb-6 rounded-xl border border-border bg-surface p-4">
        <Typography variant="subhead-16" className="mb-1 text-text">
          Components
        </Typography>
        <Typography variant="caption-12" className="leading-4 text-text-muted">
          Explore production-ready UI primitives in the Storybook navigator
          under Components, including Badge, Button, Input, BottomSheet, and
          Skeleton.
        </Typography>
      </View>

      {/* Developer & QA Guidelines */}
      <View className="rounded-xl border border-border bg-surface p-4">
        <Typography variant="subhead-16" className="mb-1 text-text">
          QA & Developer Guide
        </Typography>
        <Typography variant="caption-12" className="mb-3 text-text-muted">
          Tips for previewing and validating components on-device
        </Typography>

        <View className="gap-2">
          <Typography variant="caption-12" className="leading-4 text-text">
            • <Typography variant="caption-12-medium">Navigation:</Typography>{" "}
            Use the Storybook bottom navigator to jump between Foundations and
            Components.
          </Typography>
          <Typography variant="caption-12" className="leading-4 text-text">
            • <Typography variant="caption-12-medium">Controls:</Typography>{" "}
            Open the bottom Addons panel to test interactive prop variations and
            disabled/loading states.
          </Typography>
        </View>
      </View>
    </ScrollView>
  )
}

const meta: Meta = {
  title: "Welcome",
  component: WelcomeScreen,
  parameters: {
    layout: "fullscreen",
  },
}

export default meta

type Story = StoryObj

export const Overview: Story = {}

import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"
import { Typography } from "../components/typography"

const FOUNDATIONS = [
  {
    title: "Brand & Logo",
    storyId: "foundations-brand--ios-app-icon",
    description:
      "Wordmarks, check-in dot, app icons, and Android adaptive layer simulation.",
    tag: "Assets",
  },
  {
    title: "Colors & Semantics",
    storyId: "foundations-colors--default",
    description:
      "Brand greens, neutral surfaces, module tints, and contrast ratio validation.",
    tag: "Tokens",
  },
  {
    title: "Typography Scale",
    storyId: "foundations-typography--default",
    description:
      "Outfit typeface scale from Display 28 to Caption 12 with letter spacing.",
    tag: "Tokens",
  },
  {
    title: "Iconography Registry",
    storyId: "foundations-iconography--default",
    description:
      "Lucide Native icons configured with consistent 2px stroke and token tints.",
    tag: "Icons",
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
          <View className="h-11 w-11 rounded-xl bg-brand-strong items-center justify-center">
            <View className="flex-row items-baseline">
              <Typography variant="heading-20" className="text-white font-bold">
                k
              </Typography>
              <View className="h-2 w-2 rounded-full bg-brand ml-0.5" />
            </View>
          </View>
          <View className="flex-1">
            <View className="flex-row items-center gap-1.5">
              <View className="h-2 w-2 rounded-full bg-brand" />
              <Typography
                variant="caption-12-medium"
                className="text-brand uppercase tracking-wider"
              >
                Krew Native UI • v0.1.0
              </Typography>
            </View>
            <Typography variant="heading-20" className="text-text">
              Welcome to Krew
            </Typography>
          </View>
        </View>

        <Typography variant="body-14" className="text-text-muted leading-5">
          Internal team operating system. Native mobile component workbench
          enforcing semantic design tokens, fluid spring interactions, and touch
          accessibility across iOS and Android.
        </Typography>
      </View>

      {/* Architecture Cards */}
      <View className="mb-6">
        <Typography variant="subhead-16" className="text-text mb-1">
          Native Architecture
        </Typography>
        <Typography variant="caption-12" className="text-text-muted mb-3">
          Core technologies powering the mobile presentation layer
        </Typography>

        <View className="gap-2.5">
          <View className="rounded-xl border border-border bg-surface p-3.5">
            <View className="flex-row items-center justify-between mb-1">
              <Typography variant="body-14-medium" className="text-text">
                @krew/tokens
              </Typography>
              <Typography
                variant="caption-12"
                className="text-brand font-medium"
              >
                Single Source of Truth
              </Typography>
            </View>
            <Typography
              variant="caption-12"
              className="text-text-muted leading-4"
            >
              Defines all color values (light & dark), Outfit typography scales,
              border radii, and fluid spring physics curves.
            </Typography>
          </View>

          <View className="rounded-xl border border-border bg-surface p-3.5">
            <View className="flex-row items-center justify-between mb-1">
              <Typography variant="body-14-medium" className="text-text">
                NativeWind v4
              </Typography>
              <Typography
                variant="caption-12"
                className="text-module-attendance font-medium"
              >
                Tailwind Compilation
              </Typography>
            </View>
            <Typography
              variant="caption-12"
              className="text-text-muted leading-4"
            >
              Compiles design system utility tokens (bg-bg, bg-surface,
              text-text, border-border) into high-performance StyleSheet rules.
            </Typography>
          </View>

          <View className="rounded-xl border border-border bg-surface p-3.5">
            <View className="flex-row items-center justify-between mb-1">
              <Typography variant="body-14-medium" className="text-text">
                Expo SDK 58 & React Native 0.88
              </Typography>
              <Typography
                variant="caption-12"
                className="text-module-leave font-medium"
              >
                Native Platform
              </Typography>
            </View>
            <Typography
              variant="caption-12"
              className="text-text-muted leading-4"
            >
              Cross-platform architecture with Gorhom BottomSheet, Reanimated 4,
              and Gesture Handler for seamless mobile workflows.
            </Typography>
          </View>
        </View>
      </View>

      {/* Foundations Index */}
      <View className="mb-6">
        <Typography variant="subhead-16" className="text-text mb-1">
          Foundations Index
        </Typography>
        <Typography variant="caption-12" className="text-text-muted mb-3">
          Explore design system fundamentals and guidelines
        </Typography>

        <View className="gap-2.5">
          {FOUNDATIONS.map((f) => (
            <View
              key={f.title}
              className="rounded-xl border border-border bg-surface p-3.5"
            >
              <View className="flex-row items-center justify-between mb-1">
                <Typography variant="body-14-medium" className="text-text">
                  {f.title}
                </Typography>
                <View className="rounded-full bg-brand-soft px-2 py-0.5">
                  <Typography
                    variant="caption-12"
                    className="text-brand font-medium"
                  >
                    {f.tag}
                  </Typography>
                </View>
              </View>
              <Typography
                variant="caption-12"
                className="text-text-muted leading-4"
              >
                {f.description}
              </Typography>
            </View>
          ))}
        </View>
      </View>

      {/* Components Overview */}
      <View className="mb-6 rounded-xl border border-border bg-surface p-4">
        <Typography variant="subhead-16" className="text-text mb-1">
          Components
        </Typography>
        <Typography variant="caption-12" className="text-text-muted leading-4">
          Production-ready UI primitives are organized in the Storybook
          navigator under Components, including Badge, Button, Input,
          BottomSheet, and Skeleton.
        </Typography>
      </View>

      {/* Developer & QA Guidelines */}
      <View className="rounded-xl border border-border bg-surface p-4">
        <Typography variant="subhead-16" className="text-text mb-1">
          QA & Developer Guide
        </Typography>
        <Typography variant="caption-12" className="text-text-muted mb-3">
          Tips for previewing and validating components on-device
        </Typography>

        <View className="gap-2">
          <Typography variant="caption-12" className="text-text leading-4">
            • <Typography variant="caption-12-medium">Navigation:</Typography>{" "}
            Use the Storybook bottom navigator to jump between Foundations and
            Components.
          </Typography>
          <Typography variant="caption-12" className="text-text leading-4">
            • <Typography variant="caption-12-medium">Dark Mode:</Typography>{" "}
            Toggle system color scheme in your device/simulator settings to test
            real-time token contrast.
          </Typography>
          <Typography variant="caption-12" className="text-text leading-4">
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

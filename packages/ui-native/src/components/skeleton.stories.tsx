import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { Skeleton } from "./skeleton"
import { Typography } from "./typography"

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
} satisfies Meta<typeof Skeleton>

export default meta
type Story = StoryObj<typeof meta>

function SkeletonDocumentationScreen() {
  return (
    <ScrollView
      className="flex-1 bg-bg p-4"
      contentContainerStyle={{ paddingBottom: 60 }}
    >
      {/* Header & Introduction */}
      <View className="mb-6">
        <Typography variant="display-28" color="text">
          Skeleton Primitive
        </Typography>
        <Typography variant="body-14" color="text-muted" className="mt-1">
          Adheres to docs/design.md §6 Component 3: Skeleton. Continuous 1500ms
          animated shimmer loading primitive replacing ad-hoc placeholders.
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
              1. 1500ms Continuous Traveling Shine Effect
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Smooth hardware-accelerated linear traveling shine beam powered by
              SVG linear gradient sweep at a continuous 1500ms loop cycle.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              2. Strict Zero-Color Policy
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Base color uses color/border with shine gradient beam
              transitioning towards color/bg (Light) or color/surface (Dark).
              Zero custom hex values.
            </Typography>
          </View>

          <View className="gap-1">
            <Typography variant="body-14-medium" color="brand-text">
              3. OS Reduce Motion Support
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Listens to AccessibilityInfo.isReduceMotionEnabled() to disable
              continuous shimmer for users who prefer reduced motion.
            </Typography>
          </View>
        </View>
      </View>

      {/* Variants Gallery */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Variants Gallery
          </Typography>
        </View>

        <View className="gap-4">
          {/* Text variant */}
          <View className="gap-2 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Text Variant (Lines Placeholder)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Default height 16px, radius 4px.
            </Typography>
            <View className="gap-2 pt-2">
              <Skeleton variant="text" width="90%" height={16} />
              <Skeleton variant="text" width="70%" height={16} />
              <Skeleton variant="text" width="45%" height={16} />
            </View>
          </View>

          {/* Circular variant */}
          <View className="gap-2 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Circular Variant (Avatars / Icons)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Default width 40px, height 40px, radius 9999px.
            </Typography>
            <View className="flex-row items-center gap-3 pt-2">
              <Skeleton variant="circular" width={24} height={24} />
              <Skeleton variant="circular" width={32} height={32} />
              <Skeleton variant="circular" width={40} height={40} />
              <Skeleton variant="circular" width={48} height={48} />
            </View>
          </View>

          {/* Rectangular variant */}
          <View className="gap-2 rounded-card border border-border bg-surface p-4">
            <Typography variant="subhead-16" color="text">
              Rectangular Variant (Cards / Hero Containers)
            </Typography>
            <Typography variant="caption-12" color="text-muted">
              Default width 100%, height 120px, radius 16px (card).
            </Typography>
            <View className="pt-2">
              <Skeleton variant="rectangular" width="100%" height={100} />
            </View>
          </View>
        </View>
      </View>

      {/* Screen Loading Scaffold Mock */}
      <View className="mb-8">
        <View className="mb-3 border-b border-border pb-1.5">
          <Typography variant="heading-20" color="text">
            Approval Card Loading Scaffold
          </Typography>
        </View>

        <View className="gap-3 rounded-card border border-border bg-surface p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-3">
              <Skeleton variant="circular" width={40} height={40} />
              <View className="gap-1.5">
                <Skeleton variant="text" width={110} height={14} />
                <Skeleton variant="text" width={75} height={12} />
              </View>
            </View>
            <Skeleton
              variant="rectangular"
              width={64}
              height={24}
              radius="chip"
            />
          </View>
          <Skeleton variant="rectangular" width="100%" height={70} />
        </View>
      </View>
    </ScrollView>
  )
}

export const Default: Story = {
  render: () => <SkeletonDocumentationScreen />,
}

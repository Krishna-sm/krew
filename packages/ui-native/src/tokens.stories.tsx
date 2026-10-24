import type { Meta, StoryObj } from "@storybook/react-native"
import { Text, View } from "react-native"

function TokensPreview() {
  return (
    <View className="flex-1 items-center justify-center bg-bg p-6">
      <View className="w-full max-w-sm rounded-card border border-border bg-surface p-6">
        <Text className="font-semibold text-display-28 text-text">
          Krew Design
        </Text>
        <Text className="mt-2 font-regular text-body-14 text-text-muted">
          Dual-mode design tokens with NativeWind
        </Text>
        <View className="mt-4 flex-row gap-2">
          <View className="rounded-chip bg-status-approved-bg px-3 py-1">
            <Text className="font-medium text-caption-12-medium text-status-approved">
              Approved
            </Text>
          </View>
          <View className="rounded-chip bg-status-pending-bg px-3 py-1">
            <Text className="font-medium text-caption-12-medium text-status-pending">
              Pending
            </Text>
          </View>
        </View>
        <View className="mt-6 rounded-button bg-brand-strong py-3">
          <Text className="text-center font-medium text-body-14-medium text-surface">
            Brand Button
          </Text>
        </View>
      </View>
    </View>
  )
}

const meta: Meta<typeof TokensPreview> = {
  title: "Tokens/Preview",
  component: TokensPreview,
}

export default meta

type Story = StoryObj<typeof TokensPreview>
export const Default: Story = {}

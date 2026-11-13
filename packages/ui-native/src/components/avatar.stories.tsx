import type { AvatarSize } from "@krew/ui-shared/avatar"
import type { Meta, StoryObj } from "@storybook/react-native"
import { ScrollView, View } from "react-native"

import { Avatar, AvatarGroup } from "./avatar"
import { Icon } from "./icon"
import { Typography } from "./typography"

const portrait = (seed: string) => `https://i.pravatar.cc/128?u=${seed}`

const PEOPLE = [
  "Aarav Sharma",
  "Priya Nair",
  "Rahul Verma",
  "Sneha Iyer",
  "Vikram Rao",
  "Ananya Gupta",
  "Kabir Mehta",
  "Meera Joshi",
]

const SIZES: AvatarSize[] = ["xs", "sm", "md", "lg"]

const meta = {
  title: "Components/Avatar",
  component: Avatar,
  args: {
    src: portrait("aarav"),
    name: "Aarav Sharma",
    size: "md",
  },
} satisfies Meta<typeof Avatar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: () => (
    <ScrollView className="flex-1 bg-bg p-4" contentContainerClassName="gap-4">
      {[
        { label: "Photo", src: portrait("priya"), name: "Priya Nair" },
        { label: "Initials", src: null, name: "Priya Nair" },
        { label: "No name", src: null, name: undefined },
      ].map((row) => (
        <View key={row.label} className="flex-row items-center gap-4">
          <Typography variant="caption-12" color="text-muted" className="w-16">
            {row.label}
          </Typography>
          {SIZES.map((size) => (
            <Avatar key={size} src={row.src} name={row.name} size={size} />
          ))}
        </View>
      ))}
    </ScrollView>
  ),
}

export const Fallback: Story = {
  render: () => (
    <View className="flex-1 flex-row items-center gap-4 bg-bg p-4">
      <Avatar src="https://krew.invalid/missing.jpg" name="Rahul Verma" />
      <Avatar src="" name="Sneha Iyer" />
      <Avatar
        src={null}
        name="Vikram Rao"
        fallback={
          <View className="h-full w-full items-center justify-center bg-accent-violet-soft">
            <Icon name="User" size="sm" color="accent-violet-text" />
          </View>
        }
      />
    </View>
  ),
}

export const Group: Story = {
  render: () => (
    <View className="flex-1 gap-4 bg-bg p-4">
      {[2, 3, 8].map((count) => (
        <AvatarGroup key={count} max={3} size="sm" label="Approvers">
          {PEOPLE.slice(0, count).map((name) => (
            <Avatar key={name} src={portrait(name)} name={name} />
          ))}
        </AvatarGroup>
      ))}
    </View>
  ),
}

function DocumentationScreen() {
  const rules = [
    [
      "Pass name, so the avatar has a label and initials",
      "Leave an avatar with no name and no decorative",
    ],
    [
      "Pass decorative when the name is printed next to it",
      "Have the name read twice by VoiceOver",
    ],
    [
      "Give the group a label that says who these people are",
      "Render separate, individually announced avatars",
    ],
    [
      "Pass recyclingKey in FlatList rows",
      "Let a recycled row flash the previous person's photo",
    ],
  ]

  return (
    <ScrollView className="flex-1 bg-bg p-4" contentContainerClassName="gap-4">
      <Typography variant="display-28" color="text">
        Avatar
      </Typography>
      <Typography variant="body-14" color="text-muted">
        A circle that renders Image. Initials (or a User icon) show straight
        away and the photo fades in over them. Sizes: xs 24, sm 32, md 40, lg
        64. No online or status indicator.
      </Typography>
      <View className="overflow-hidden rounded-card border border-border">
        <View className="flex-row bg-surface">
          <Typography
            variant="body-14-medium"
            color="status-approved"
            className="flex-1 p-3"
          >
            Do
          </Typography>
          <Typography
            variant="body-14-medium"
            color="status-rejected"
            className="flex-1 p-3"
          >
            Don&apos;t
          </Typography>
        </View>
        {rules.map(([good, bad]) => (
          <View key={good} className="flex-row border-t border-border">
            <Typography
              variant="caption-12"
              color="text"
              className="flex-1 p-3"
            >
              {good}
            </Typography>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="flex-1 p-3"
            >
              {bad}
            </Typography>
          </View>
        ))}
      </View>
    </ScrollView>
  )
}

export const Documentation: Story = {
  render: () => <DocumentationScreen />,
}

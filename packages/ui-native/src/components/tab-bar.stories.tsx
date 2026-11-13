import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"

import { Icon } from "./icon"
import { TabBar, type TabBarItem } from "./tab-bar"

const twoTabs: TabBarItem[] = [
  {
    key: "home",
    label: "Home",
    icon: ({ color }) => <Icon name="House" size={20} color={color} />,
  },
  {
    key: "settings",
    label: "Settings",
    icon: ({ color }) => <Icon name="Settings" size={20} color={color} />,
  },
]

const fourTabs: TabBarItem[] = [
  {
    key: "home",
    label: "Home",
    icon: ({ color }) => <Icon name="House" size={20} color={color} />,
  },
  {
    key: "calendar",
    label: "Attendance",
    icon: ({ color }) => <Icon name="CalendarBlank" size={20} color={color} />,
  },
  {
    key: "profile",
    label: "Profile",
    icon: ({ color }) => <Icon name="User" size={20} color={color} />,
  },
  {
    key: "settings",
    label: "Settings",
    badge: 3,
    icon: ({ color }) => <Icon name="Settings" size={20} color={color} />,
  },
]

const meta = {
  title: "Components/TabBar",
  component: TabBar,
  args: {
    items: twoTabs,
    activeKey: "home",
    onSelect: () => {},
  },
} satisfies Meta<typeof TabBar>

export default meta
type Story = StoryObj<typeof meta>

export const TwoTabs: Story = {
  render: () => {
    const [active, setActive] = React.useState("home")
    return (
      <View className="flex-1 justify-end bg-bg">
        <TabBar items={twoTabs} activeKey={active} onSelect={setActive} />
      </View>
    )
  },
}

export const FourTabsWithBadge: Story = {
  render: () => {
    const [active, setActive] = React.useState("home")
    return (
      <View className="flex-1 justify-end bg-bg">
        <TabBar items={fourTabs} activeKey={active} onSelect={setActive} />
      </View>
    )
  },
}

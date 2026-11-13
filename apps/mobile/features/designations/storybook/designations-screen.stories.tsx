import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import type { Meta, StoryObj } from "@storybook/react-native"
import { DesignationsScreen } from "../components/designations-screen"

const meta = {
  title: "Features/Designations/DesignationsScreen",
  component: DesignationsScreen,
  args: {
    onCreatePress: createStorybookAction("onCreatePress"),
    onDesignationPress: createStorybookAction("onDesignationPress"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
  },
} satisfies Meta<typeof DesignationsScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

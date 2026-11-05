import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import type { Meta, StoryObj } from "@storybook/react-native"
import { RolesScreen } from "../components/roles-screen"

const meta = {
  title: "Features/Roles/RolesScreen",
  component: RolesScreen,
  args: {
    onCreatePress: createStorybookAction("onCreatePress"),
    onRolePress: createStorybookAction("onRolePress"),
    onRoleActionsPress: createStorybookAction("onRoleActionsPress"),
    onEditPress: createStorybookAction("onEditPress"),
    onDeletePress: createStorybookAction("onDeletePress"),
  },
} satisfies Meta<typeof RolesScreen>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

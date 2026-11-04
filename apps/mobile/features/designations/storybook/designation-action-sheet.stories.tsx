import { createStorybookAction } from "@/features/auth/storybook/mock-actions"
import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import type { Meta, StoryObj } from "@storybook/react-native"
import { DesignationActionSheet } from "../components/designation-action-sheet"

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-1",
  name: "Senior Software Engineer",
  description: "Core architecture",
  headcount: 5,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Designations/DesignationActionSheet",
  component: DesignationActionSheet,
  args: {
    open: true,
    designation: mockDesignation,
    onOpenChange: createStorybookAction("onOpenChange"),
    onEditPress: createStorybookAction("onEditPress"),
    onArchivePress: createStorybookAction("onArchivePress"),
  },
} satisfies Meta<typeof DesignationActionSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

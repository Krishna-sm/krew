import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { RestoreDesignationAlert } from "../components/restore-designation-alert"

const mockArchivedDesignation: DesignationSummaryResponse = {
  id: "desig-archived",
  name: "Quality Analyst",
  description: "Manual and automated QA",
  departmentId: null,
  headcount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: "2026-02-01T00:00:00.000Z",
  remark: "Role consolidated",
}

const meta = {
  title: "Features/Designations/RestoreDesignationAlert",
  component: RestoreDesignationAlert,
  args: {
    open: true,
    designation: mockArchivedDesignation,
    onOpenChange: createStorybookAction("onOpenChange"),
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof RestoreDesignationAlert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { DesignationFormSheet } from "../components/designation-form-sheet"

const mockDesignation: DesignationSummaryResponse = {
  id: "desig-1",
  name: "Staff Engineer",
  description: "Technical leader and squad architect",
  departmentId: null,
  headcount: 3,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Designations/DesignationFormSheet",
  component: DesignationFormSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof DesignationFormSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Create: Story = {
  args: {
    designation: null,
  },
}

export const Edit: Story = {
  args: {
    designation: mockDesignation,
  },
}

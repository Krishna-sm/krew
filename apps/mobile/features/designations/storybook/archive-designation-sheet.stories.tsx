import type { DesignationSummaryResponse } from "@krew/contracts-designation"
import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { ArchiveDesignationSheet } from "../components/archive-designation-sheet"

const mockDesignationZeroMembers: DesignationSummaryResponse = {
  id: "desig-zero",
  name: "Intern",
  description: "Internship program",
  departmentId: null,
  headcount: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockDesignationWithMembers: DesignationSummaryResponse = {
  id: "desig-members",
  name: "Software Engineer",
  description: "Product feature squads",
  departmentId: null,
  headcount: 4,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const mockTargetDesignation: DesignationSummaryResponse = {
  id: "desig-target",
  name: "Senior Software Engineer",
  description: "Architecture and senior guidance",
  departmentId: null,
  headcount: 6,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: null,
  archivedAt: null,
  remark: null,
}

const meta = {
  title: "Features/Designations/ArchiveDesignationSheet",
  component: ArchiveDesignationSheet,
  args: {
    open: true,
    allDesignations: [
      mockDesignationZeroMembers,
      mockDesignationWithMembers,
      mockTargetDesignation,
    ],
    onOpenChange: createStorybookAction("onOpenChange"),
    onConfirm: createStorybookAction("onConfirm"),
  },
} satisfies Meta<typeof ArchiveDesignationSheet>

export default meta
type Story = StoryObj<typeof meta>

export const ZeroMembers: Story = {
  args: {
    designation: mockDesignationZeroMembers,
  },
}

export const ActiveMembersDetected: Story = {
  args: {
    designation: mockDesignationWithMembers,
  },
}

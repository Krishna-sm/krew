import type { Meta, StoryObj } from "@storybook/react-native"

import { createStorybookAction } from "@/features/auth/storybook/mock-actions"

import { CreateDesignationSheet } from "../components/create-designation-sheet"

const meta = {
  title: "Features/Designations/CreateDesignationSheet",
  component: CreateDesignationSheet,
  args: {
    open: true,
    onOpenChange: createStorybookAction("onOpenChange"),
    onSubmit: createStorybookAction("onSubmit"),
  },
} satisfies Meta<typeof CreateDesignationSheet>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

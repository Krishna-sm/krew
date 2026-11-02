import { locales } from "@krew/locals"
import { LocalsProvider } from "@krew/locals/client"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"
import { DepartmentTable } from "../components/department-table"
import { mockDepartments } from "./fixtures"

const meta = {
  title: "Features/Departments/DepartmentTable",
  component: DepartmentTable,
  parameters: {
    layout: "padded",
  },
  args: {
    departments: mockDepartments.filter((d) => !d.archivedAt),
    isLoading: false,
    onEdit: () => {},
    onArchive: () => {},
    onTransferMembers: () => {},
    onViewMembers: () => {},
  },
  decorators: [
    (Story) => (
      <LocalsProvider locale={locales[0]}>
        <Story />
      </LocalsProvider>
    ),
  ],
} satisfies Meta<typeof DepartmentTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Programming")).toBeVisible()
    await expect(canvas.getByText("PROG")).toBeVisible()
    await expect(canvas.getByText("Aarav Sharma")).toBeVisible()
  },
}

export const Loading: Story = {
  args: {
    isLoading: true,
  },
}

export const Empty: Story = {
  args: {
    departments: [],
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("No departments found")).toBeVisible()
  },
}

export const Archived: Story = {
  args: {
    departments: mockDepartments.filter((d) => Boolean(d.archivedAt)),
    onUnarchive: () => {},
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Legacy Support")).toBeVisible()
    await expect(canvas.getByText("Restore")).toBeVisible()
  },
}

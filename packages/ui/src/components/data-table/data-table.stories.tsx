import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { Badge } from "../badge"
import { Button } from "../button"
import { Typography } from "../typography"
import { DataTable, type Column } from "./data-table"

interface StoryDepartment {
  id: string
  name: string
  code: string
  lead: string
  members: number
  status: "active" | "archived"
}

const mockDepartments: StoryDepartment[] = [
  {
    id: "dept-1",
    name: "Engineering",
    code: "ENG",
    lead: "Aarav Sharma",
    members: 14,
    status: "active",
  },
  {
    id: "dept-2",
    name: "Human Resources",
    code: "HR",
    lead: "Priya Nair",
    members: 3,
    status: "active",
  },
  {
    id: "dept-3",
    name: "Design & UX",
    code: "DES",
    lead: "Ananya Iyer",
    members: 5,
    status: "active",
  },
]

const columns: Column<StoryDepartment>[] = [
  {
    id: "name",
    header: "Department",
    cell: (row) => (
      <div className="flex flex-col">
        <Typography variant="body-14-medium" className="font-medium text-text">
          {row.name}
        </Typography>
        <Typography variant="caption-12" className="text-text-muted">
          /{row.code.toLowerCase()}
        </Typography>
      </div>
    ),
    minWidth: 200,
    grow: true,
  },
  {
    id: "code",
    header: "Code",
    cell: (row) => (
      <Badge variant="neutral">
        <Badge.Label>{row.code}</Badge.Label>
      </Badge>
    ),
    minWidth: 100,
  },
  {
    id: "lead",
    header: "Department Lead",
    cell: (row) => (
      <Typography variant="body-14" className="text-text">
        {row.lead}
      </Typography>
    ),
    minWidth: 160,
  },
  {
    id: "members",
    header: "Members",
    cell: (row) => (
      <Typography variant="body-14" className="font-medium text-text">
        {row.members}
      </Typography>
    ),
    minWidth: 90,
    numeric: true,
  },
  {
    id: "actions",
    header: "Actions",
    cell: () => (
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost">
          Edit
        </Button>
      </div>
    ),
    minWidth: 100,
    numeric: true,
  },
]

const meta = {
  title: "Components/DataTable",
  component: DataTable,
  parameters: {
    layout: "padded",
  },
  args: {
    label: "Departments Directory",
    columns: columns as readonly Column<unknown>[],
    rows: mockDepartments as readonly unknown[],
    rowKey: (row: unknown) => (row as StoryDepartment).id,
    status: "ready",
    empty: <div>No departments</div>,
    mobile: (row: unknown) => {
      const dept = row as StoryDepartment
      return (
        <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-4">
          <div className="flex items-center justify-between">
            <Typography
              variant="body-14-medium"
              className="font-semibold text-text"
            >
              {dept.name}
            </Typography>
            <Badge variant="neutral">
              <Badge.Label>{dept.code}</Badge.Label>
            </Badge>
          </div>
          <Typography variant="caption-12" className="text-text-muted">
            Lead: {dept.lead} • {dept.members} members
          </Typography>
        </div>
      )
    },
  },
} satisfies Meta<typeof DataTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getAllByText("Engineering")[0]).toBeInTheDocument()
    await expect(canvas.getAllByText("Human Resources")[0]).toBeInTheDocument()
  },
}

export const Loading: Story = {
  args: {
    label: "Loading Directory",
    columns: columns as readonly Column<unknown>[],
    rows: [],
    rowKey: (row: unknown) => (row as StoryDepartment).id,
    status: "loading",
    skeletonRows: 3,
    empty: <div>No departments</div>,
    mobile: () => <div />,
  },
}

export const Empty: Story = {
  args: {
    label: "Empty Directory",
    columns: columns as readonly Column<unknown>[],
    rows: [],
    rowKey: (row: unknown) => (row as StoryDepartment).id,
    status: "ready",
    empty: (
      <div className="rounded-card border border-border bg-surface p-8 text-center text-text-muted">
        No departments found.
      </div>
    ),
    mobile: () => <div />,
  },
}

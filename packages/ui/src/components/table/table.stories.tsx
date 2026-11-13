import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, within } from "storybook/test"

import { Badge } from "../badge"
import { Button } from "../button"
import { Typography } from "../typography"
import { Table } from "./table"

const meta = {
  title: "Components/Table",
  component: Table,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

const rows = [
  {
    name: "Programming",
    slug: "programming",
    code: "PROG",
    lead: "Aarav Sharma",
    members: 14,
    status: "active",
  },
  {
    name: "Human Resource",
    slug: "human-resource",
    code: "HR",
    lead: "Priya Nair",
    members: 3,
    status: "active",
  },
  {
    name: "DevOps & Cloud",
    slug: "devops-cloud",
    code: "DEVOPS",
    lead: "Rohan Verma",
    members: 6,
    status: "active",
  },
]

export const Default: Story = {
  render: () => (
    <div className="w-full max-w-4xl space-y-4">
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.Head>Department</Table.Head>
            <Table.Head>Code</Table.Head>
            <Table.Head>Lead</Table.Head>
            <Table.Head align="right">Members</Table.Head>
            <Table.Head align="right">Action</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row.code}>
              <Table.Cell>
                <div className="flex flex-col gap-0.5">
                  <Typography as="span" variant="body-14-medium" color="text">
                    {row.name}
                  </Typography>
                  <Typography as="span" variant="caption-12" color="text-muted">
                    /{row.slug}
                  </Typography>
                </div>
              </Table.Cell>
              <Table.Cell>
                <Badge variant="neutral">
                  <Badge.Label>{row.code}</Badge.Label>
                </Badge>
              </Table.Cell>
              <Table.Cell>{row.lead}</Table.Cell>
              <Table.Cell align="right">{row.members}</Table.Cell>
              <Table.Cell align="right">
                <Button variant="ghost" size="sm">
                  View
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Programming")).toBeVisible()
    await expect(canvas.getByText("Human Resource")).toBeVisible()
    await expect(canvas.getByText("PROG")).toBeVisible()
  },
}

export const Compact: Story = {
  render: () => (
    <div className="w-full max-w-2xl space-y-4">
      <Table density="compact">
        <Table.Header>
          <Table.Row>
            <Table.Head>Department</Table.Head>
            <Table.Head align="right">Count</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row.code}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell align="right">{row.members}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Programming")).toBeVisible()
  },
}

export const Empty: Story = {
  render: () => (
    <div className="w-full max-w-3xl space-y-4">
      <Table>
        <Table.Header>
          <Table.Row>
            <Table.Head>Department</Table.Head>
            <Table.Head>Code</Table.Head>
            <Table.Head align="right">Members</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Empty colSpan={3}>
            <div className="flex flex-col items-center justify-center gap-1.5 py-6">
              <Typography as="span" variant="body-14-medium" color="text">
                No departments found
              </Typography>
              <Typography as="span" variant="caption-12" color="text-muted">
                Try adjusting your search or filter to find what you&apos;re
                looking for.
              </Typography>
            </div>
          </Table.Empty>
        </Table.Body>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("No departments found")).toBeVisible()
  },
}

import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"

import { Badge } from "../badge"
import { Typography } from "../typography"
import { Tabs } from "./tabs"

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Tabs>

export default meta
type Story = StoryObj<typeof meta>

export const Line: Story = {
  render: () => (
    <div className="w-full max-w-xl space-y-4">
      <Tabs defaultValue="departments" variant="line">
        <Tabs.List aria-label="Organization">
          <Tabs.Tab value="departments">Departments</Tabs.Tab>
          <Tabs.Tab value="members">Members</Tabs.Tab>
          <Tabs.Tab value="roles">Roles</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="departments">
          <Typography as="p" variant="body-14" color="text">
            Departments directory and management.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="members">
          <Typography as="p" variant="body-14" color="text">
            Organization member directory.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="roles">
          <Typography as="p" variant="body-14" color="text">
            Access control and designations.
          </Typography>
        </Tabs.Panel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const tablist = canvas.getByRole("tablist", { name: "Organization" })
    await expect(tablist).toBeVisible()
    const deptTab = canvas.getByRole("tab", { name: "Departments" })
    await expect(deptTab).toHaveAttribute("aria-selected", "true")
    await expect(
      canvas.getByText("Departments directory and management.")
    ).toBeVisible()

    const membersTab = canvas.getByRole("tab", { name: "Members" })
    await userEvent.click(membersTab)
    await expect(membersTab).toHaveAttribute("aria-selected", "true")
    await expect(
      canvas.getByText("Organization member directory.")
    ).toBeVisible()
  },
}

export const Switcher: Story = {
  render: () => (
    <div className="w-full max-w-md space-y-4">
      <Tabs defaultValue="active" variant="switcher">
        <Tabs.List aria-label="Status Filter">
          <Tabs.Tab value="active">Active</Tabs.Tab>
          <Tabs.Tab value="archived">Archived</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="active">
          <Typography as="p" variant="body-14" color="text-muted">
            Displaying all active records.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="archived">
          <Typography as="p" variant="body-14" color="text-muted">
            Displaying archived historical records.
          </Typography>
        </Tabs.Panel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const activeTab = canvas.getByRole("tab", { name: "Active" })
    await expect(activeTab).toHaveAttribute("aria-selected", "true")
    const archivedTab = canvas.getByRole("tab", { name: "Archived" })
    await userEvent.click(archivedTab)
    await expect(archivedTab).toHaveAttribute("aria-selected", "true")
    await expect(
      canvas.getByText("Displaying archived historical records.")
    ).toBeVisible()
  },
}

export const Section: Story = {
  render: () => (
    <div className="w-full max-w-xl space-y-4">
      <Tabs defaultValue="general" variant="section">
        <Tabs.List aria-label="Settings Section">
          <Tabs.Tab value="general">General</Tabs.Tab>
          <Tabs.Tab value="notifications">Notifications</Tabs.Tab>
          <Tabs.Tab value="security">Security</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="general">
          <Typography as="p" variant="body-14" color="text">
            General company configurations.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="notifications">
          <Typography as="p" variant="body-14" color="text">
            Notification delivery settings.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="security">
          <Typography as="p" variant="body-14" color="text">
            Security and authentication policies.
          </Typography>
        </Tabs.Panel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("tablist", { name: "Settings Section" })
    ).toBeVisible()
    await expect(canvas.getByRole("tab", { name: "General" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
  },
}

export const Pills: Story = {
  render: () => (
    <div className="w-full max-w-xl space-y-4">
      <Tabs defaultValue="all" variant="pills">
        <Tabs.List aria-label="Department Filter">
          <Tabs.Tab value="all">All</Tabs.Tab>
          <Tabs.Tab value="eng">Engineering</Tabs.Tab>
          <Tabs.Tab value="design">Design</Tabs.Tab>
          <Tabs.Tab value="hr">HR</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="all">
          <Typography as="p" variant="body-14" color="text">
            All team members.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="eng">
          <Typography as="p" variant="body-14" color="text">
            Engineering team members.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="design">
          <Typography as="p" variant="body-14" color="text">
            Design team members.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="hr">
          <Typography as="p" variant="body-14" color="text">
            HR team members.
          </Typography>
        </Tabs.Panel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("tablist", { name: "Department Filter" })
    ).toBeVisible()
    const engTab = canvas.getByRole("tab", { name: "Engineering" })
    await userEvent.click(engTab)
    await expect(engTab).toHaveAttribute("aria-selected", "true")
    await expect(canvas.getByText("Engineering team members.")).toBeVisible()
  },
}

export const WithBadge: Story = {
  render: () => (
    <div className="w-full max-w-xl space-y-4">
      <Tabs defaultValue="active" variant="line">
        <Tabs.List aria-label="Tabs with counters">
          <Tabs.Tab value="active" className="flex items-center gap-2">
            <span>Active</span>
            <Badge variant="neutral">
              <Badge.Label>12</Badge.Label>
            </Badge>
          </Tabs.Tab>
          <Tabs.Tab value="archived" className="flex items-center gap-2">
            <span>Archived</span>
            <Badge variant="neutral">
              <Badge.Label>3</Badge.Label>
            </Badge>
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="active">
          <Typography as="p" variant="body-14" color="text">
            12 active departments available.
          </Typography>
        </Tabs.Panel>
        <Tabs.Panel value="archived">
          <Typography as="p" variant="body-14" color="text">
            3 archived departments on record.
          </Typography>
        </Tabs.Panel>
      </Tabs>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("12")).toBeVisible()
    await expect(canvas.getByText("3")).toBeVisible()
  },
}

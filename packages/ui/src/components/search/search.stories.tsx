import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"
import { Button } from "../button"
import { Icon } from "../icon"
import { Tabs } from "../tabs"
import { Typography } from "../typography"
import { Search, type SearchProps } from "./search"

function ControlledSearch(props: Partial<SearchProps>) {
  const [value, setValue] = React.useState(props.value ?? "")
  return (
    <Search
      {...props}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onClear={() => setValue("")}
    />
  )
}

const meta = {
  title: "Components/Search",
  component: Search,
  parameters: { layout: "padded" },
  args: {
    value: "",
    placeholder: "Search departments",
    clearLabel: "Clear search",
    disabled: false,
    onClear: () => {},
  },
  argTypes: {
    placeholder: { control: "text" },
    clearLabel: { control: "text" },
    disabled: { control: "boolean" },
    value: { control: false },
    onClear: { control: false },
  },
  render: (args) => (
    <div className="max-w-md">
      <ControlledSearch {...args} />
    </div>
  ),
} satisfies Meta<typeof Search>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole("searchbox")
    await expect(
      canvas.queryByRole("button", { name: "Clear search" })
    ).toBeNull()

    await userEvent.type(input, "Engineering")
    await expect(input).toHaveValue("Engineering")

    await userEvent.click(canvas.getByRole("button", { name: "Clear search" }))
    await expect(input).toHaveValue("")
    await expect(
      canvas.queryByRole("button", { name: "Clear search" })
    ).toBeNull()

    await userEvent.type(input, "Ops")
    await userEvent.keyboard("{Escape}")
    await expect(input).toHaveValue("")
  },
}

export const WithValue: Story = {
  args: { value: "Engineering" },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("searchbox")).toHaveValue("Engineering")
    await expect(
      canvas.getByRole("button", { name: "Clear search" })
    ).toBeVisible()
  },
}

export const Disabled: Story = {
  args: { value: "Engineering", disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("searchbox")).toBeDisabled()
    await expect(
      canvas.queryByRole("button", { name: "Clear search" })
    ).toBeNull()
  },
}

export const InListView: Story = {
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="flex min-h-screen flex-col gap-6 bg-surface px-4 py-6 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <Typography as="h1" variant="heading-20" color="text">
            Departments
          </Typography>
          <Typography as="p" variant="body-14" color="text-muted">
            Organize your teams and their reporting lines.
          </Typography>
        </div>
        <Button variant="primary" size="sm" className="h-10 px-4">
          <Icon name="Plus" size="sm" color="surface" />
          Create
        </Button>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs defaultValue="active" variant="switcher">
          <Tabs.List aria-label="Department status">
            <Tabs.Tab value="active">Active</Tabs.Tab>
            <Tabs.Tab value="archived">Archived</Tabs.Tab>
          </Tabs.List>
        </Tabs>
        <ControlledSearch
          placeholder="Search departments"
          wrapperClassName="md:w-96"
        />
      </div>

      <div className="flex h-64 items-center justify-center rounded-card border border-dashed border-border">
        <Typography variant="body-14" color="text-muted">
          Table
        </Typography>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByRole("search")).toBeVisible()
    await expect(canvas.getByRole("tablist")).toBeVisible()
  },
}

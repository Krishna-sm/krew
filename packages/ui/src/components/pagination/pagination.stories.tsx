import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"

import { Pagination } from "./pagination"

const meta = {
  title: "Components/Pagination",
  component: Pagination,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof Pagination>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <Pagination aria-label="Page navigation">
        <Pagination.Content>
          <Pagination.Item>
            <Pagination.Previous />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link page={1} isActive>
              1
            </Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link page={2}>2</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link page={3}>3</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Ellipsis />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link page={8}>8</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next />
          </Pagination.Item>
        </Pagination.Content>
      </Pagination>
      <Pagination.Info current={1} pageSize={10} total={78} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("1")).toHaveAttribute("aria-current", "page")
    await expect(canvas.getByText(/Showing/)).toBeVisible()
    await expect(canvas.getByText("78")).toBeVisible()
    const page2 = canvas.getByText("2")
    await userEvent.click(page2)
  },
}

export const Simple: Story = {
  render: () => (
    <Pagination aria-label="Simple previous next">
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next />
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.getByText("Previous")).toBeVisible()
    await expect(canvas.getByText("Next")).toBeVisible()
  },
}

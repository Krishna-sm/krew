import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { DocumentPicker } from "./document-picker"

const meta = {
  title: "Components/DocumentPicker",
  component: DocumentPicker,
  parameters: {
    layout: "padded",
  },
} satisfies Meta<typeof DocumentPicker>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(null)
    return (
      <div className="max-w-md">
        <DocumentPicker value={value} onChange={setValue} />
      </div>
    )
  },
}

export const WithImage: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>(
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
    )
    return (
      <div className="max-w-md">
        <DocumentPicker value={value} onChange={setValue} />
      </div>
    )
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="max-w-md">
      <DocumentPicker disabled />
    </div>
  ),
}

export const Invalid: Story = {
  render: () => (
    <div className="max-w-md">
      <DocumentPicker invalid />
    </div>
  ),
}

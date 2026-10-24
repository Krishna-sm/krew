import { Button } from "@krew/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "destructive"],
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
    },
    disabled: {
      control: "boolean",
    },
    loading: {
      control: "boolean",
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    variant: "primary",
    size: "md",
    disabled: false,
    loading: false,
  },
  render: (args) => (
    <Button {...args}>
      <Button.Icon name="Plus" />
      <Button.Label>Apply Leave</Button.Label>
    </Button>
  ),
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Button variant="primary">
        <Button.Icon name="Plus" />
        <Button.Label>Primary</Button.Label>
      </Button>
      <Button variant="secondary">
        <Button.Icon name="Filter" />
        <Button.Label>Secondary</Button.Label>
      </Button>
      <Button variant="ghost">
        <Button.Icon name="Heart" />
        <Button.Label>Ghost</Button.Label>
      </Button>
      <Button variant="destructive">
        <Button.Icon name="XCircle" />
        <Button.Label>Destructive</Button.Label>
      </Button>
    </div>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4 p-4">
      <Button size="sm">
        <Button.Icon name="Plus" />
        <Button.Label>Small (36px)</Button.Label>
      </Button>
      <Button size="md">
        <Button.Icon name="Plus" />
        <Button.Label>Medium (44px)</Button.Label>
      </Button>
      <Button size="lg">
        <Button.Icon name="Plus" />
        <Button.Label>Large (52px)</Button.Label>
      </Button>
    </div>
  ),
}

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-center gap-4">
        <Button variant="primary">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="primary" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="primary" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="secondary">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="secondary" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="secondary" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="ghost">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="ghost" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="ghost" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <Button variant="destructive">
          <Button.Label>Default</Button.Label>
        </Button>
        <Button variant="destructive" disabled>
          <Button.Label>Disabled</Button.Label>
        </Button>
        <Button variant="destructive" loading>
          <Button.Icon name="ArrowsClockwise" className="animate-spin" />
          <Button.Label>Loading...</Button.Label>
        </Button>
      </div>
    </div>
  ),
}

export const CompositionGallery: Story = {
  render: () => (
    <div className="flex flex-col gap-6 p-6">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-text-muted uppercase">
          Icon Positioning
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md">
            <Button.Icon name="Plus" />
            <Button.Label>Left Icon</Button.Label>
          </Button>
          <Button variant="primary" size="md">
            <Button.Label>Right Icon</Button.Label>
            <Button.Icon name="ChevronRight" />
          </Button>
          <Button variant="secondary" size="md">
            <Button.Icon name="Search" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-text-muted uppercase">
          HR Workflow Actions
        </h3>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary" size="md">
            <Button.Icon name="CalendarCheck" />
            <Button.Label>Swipe to Check In</Button.Label>
          </Button>
          <Button variant="secondary" size="md">
            <Button.Icon name="FirstAid" />
            <Button.Label>Apply Medical Leave</Button.Label>
          </Button>
          <Button variant="destructive" size="sm">
            <Button.Icon name="X" />
            <Button.Label>Reject Request</Button.Label>
          </Button>
        </div>
      </div>
    </div>
  ),
}

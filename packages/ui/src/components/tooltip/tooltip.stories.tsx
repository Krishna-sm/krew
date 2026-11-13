import { TOOLTIP_ALIGNS, TOOLTIP_SIDES } from "@krew/ui-shared/tooltip"
import type { Meta, StoryObj } from "@storybook/react-vite"

import { Button } from "../button"
import { Icon } from "../icon"
import {
  Tooltip,
  TooltipArrow,
  TooltipPopup,
  TooltipPortal,
  TooltipPositioner,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from "./tooltip"

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    side: {
      control: "select",
      options: TOOLTIP_SIDES,
      description: "Preferred edge of the trigger to position the tooltip",
    },
    align: {
      control: "select",
      options: TOOLTIP_ALIGNS,
      description: "Alignment relative to the trigger",
    },
    variant: {
      control: "select",
      options: ["default", "surface"],
      description: "Visual appearance style",
    },
    showArrow: {
      control: "boolean",
      description: "Whether to display the directional arrow tip",
    },
    shortcut: {
      control: "text",
      description: "Optional keyboard shortcut badge (e.g. ⌘K, Ctrl+S)",
    },
  },
  args: {
    side: "top",
    align: "center",
    variant: "default",
    showArrow: true,
  },
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <Tooltip content="Edit profile" {...args}>
      <Button
        variant="secondary"
        size="sm"
        className="size-9 p-0"
        aria-label="Edit profile"
      >
        <Icon name="PencilSimple" size={16} />
      </Button>
    </Tooltip>
  ),
}

export const WithShortcut: Story = {
  render: (args) => (
    <Tooltip content="Quick search" shortcut="⌘K" {...args}>
      <Button variant="secondary" size="sm">
        <Icon name="Search" size={16} className="mr-2" />
        Search workspace
      </Button>
    </Tooltip>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="inline-flex h-fit items-center gap-6">
      <Tooltip content="High contrast tooltip (default)" variant="default">
        <Button variant="secondary">Default Variant</Button>
      </Tooltip>

      <Tooltip content="Surface card tooltip" variant="surface">
        <Button variant="secondary">Surface Variant</Button>
      </Tooltip>
    </div>
  ),
}

export const Placements: Story = {
  render: () => (
    <div className="grid h-fit w-fit grid-cols-2 gap-8 p-8">
      <div className="flex justify-center">
        <Tooltip content="Top positioned" side="top">
          <Button variant="secondary">Top</Button>
        </Tooltip>
      </div>

      <div className="flex justify-center">
        <Tooltip content="Bottom positioned" side="bottom">
          <Button variant="secondary">Bottom</Button>
        </Tooltip>
      </div>

      <div className="flex justify-center">
        <Tooltip content="Left positioned" side="left">
          <Button variant="secondary">Left</Button>
        </Tooltip>
      </div>

      <div className="flex justify-center">
        <Tooltip content="Right positioned" side="right">
          <Button variant="secondary">Right</Button>
        </Tooltip>
      </div>
    </div>
  ),
}

export const GroupedProvider: Story = {
  render: () => (
    <TooltipProvider delay={300} timeout={250}>
      <div className="inline-flex h-fit w-fit items-center gap-1 rounded-button border border-border bg-surface p-1 shadow-sm">
        <Tooltip content="Bold" shortcut="⌘B">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Bold"
            className="size-9 p-0 text-text hover:bg-bg"
          >
            <span className="text-sm font-bold">B</span>
          </Button>
        </Tooltip>

        <Tooltip content="Italic" shortcut="⌘I">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Italic"
            className="size-9 p-0 text-text hover:bg-bg"
          >
            <span className="font-serif text-sm italic">I</span>
          </Button>
        </Tooltip>

        <Tooltip content="Underline" shortcut="⌘U">
          <Button
            variant="ghost"
            size="sm"
            aria-label="Underline"
            className="size-9 p-0 text-text hover:bg-bg"
          >
            <span className="text-sm underline">U</span>
          </Button>
        </Tooltip>
      </div>
    </TooltipProvider>
  ),
}

export const CompoundComposition: Story = {
  render: () => (
    <TooltipRoot>
      <TooltipTrigger asChild>
        <Button variant="primary">Custom Compound Trigger</Button>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipPositioner side="top" sideOffset={8}>
          <TooltipPopup variant="default">
            <span>Detailed composition with custom markup</span>
            <TooltipArrow />
          </TooltipPopup>
        </TooltipPositioner>
      </TooltipPortal>
    </TooltipRoot>
  ),
}

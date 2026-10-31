import iconSvgUrl from "@krew/brand/krew-icon.svg"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, within } from "storybook/test"
import { Badge } from "../badge"
import { Icon } from "../icon"
import { Image } from "../image"
import { Typography } from "../typography"
import { Sidebar, SidebarProvider } from "./sidebar"

const meta = {
  title: "Components/Sidebar",
  component: Sidebar,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof Sidebar>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <div className="h-[600px] w-full flex bg-bg text-text">
      <SidebarProvider defaultCollapsed={false}>
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand
              logo={
                <Image
                  src={iconSvgUrl}
                  alt="Krew"
                  width={32}
                  height={32}
                  fit="contain"
                />
              }
              title="Krew"
              subtitle="Product & Engineering"
            />
            <Sidebar.Trigger />
          </Sidebar.Header>
          <Sidebar.Nav>
            <Sidebar.Item
              icon={<Icon name="House" size="sm" />}
              label="Overview"
              active
            />
            <Sidebar.Group
              icon={<Icon name="Users" size="sm" />}
              label="Team"
              defaultOpen
            >
              <Sidebar.SubItem label="Members" active />
              <Sidebar.SubItem label="Departments" />
              <Sidebar.SubItem label="Invitations" />
            </Sidebar.Group>
            <Sidebar.Item
              icon={<Icon name="CalendarBlank" size="sm" />}
              label="Attendance"
              badge={<Badge variant="info">3</Badge>}
            />
            <Sidebar.Item
              icon={<Icon name="Settings" size="sm" />}
              label="Settings"
            />
          </Sidebar.Nav>
          <Sidebar.Footer>
            <Typography variant="caption-12" color="text-muted">
              v.1.1.1
            </Typography>
          </Sidebar.Footer>
        </Sidebar>
      </SidebarProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const desktopAside = canvasElement.querySelector(
      'aside[data-sidebar="desktop"]'
    ) as HTMLElement
    const canvas = within(desktopAside)
    await expect(canvas.getByText("Krew")).toBeInTheDocument()
    await expect(canvas.getByText("Product & Engineering")).toBeInTheDocument()
    await expect(canvas.getByText("Overview")).toBeInTheDocument()
    await expect(canvas.getByText("Members")).toBeInTheDocument()
    await expect(canvas.getByText("v.1.1.1")).toBeInTheDocument()
  },
}

export const Collapsed: Story = {
  render: () => (
    <div className="h-[600px] w-full flex bg-bg text-text">
      <SidebarProvider defaultCollapsed={true}>
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand
              logo={
                <Image
                  src={iconSvgUrl}
                  alt="Krew"
                  width={32}
                  height={32}
                  fit="contain"
                />
              }
            />
          </Sidebar.Header>
          <Sidebar.Nav>
            <Sidebar.Item
              icon={<Icon name="House" size="sm" />}
              label="Overview"
              active
            />
            <Sidebar.Item
              icon={<Icon name="Settings" size="sm" />}
              label="Settings"
            />
          </Sidebar.Nav>
          <Sidebar.Footer>
            <Typography
              variant="caption-12"
              color="text-muted"
              className="font-mono"
            >
              v1
            </Typography>
          </Sidebar.Footer>
        </Sidebar>
      </SidebarProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const desktopAside = canvasElement.querySelector(
      'aside[data-sidebar="desktop"]'
    ) as HTMLElement
    await expect(desktopAside).toHaveClass("w-16")
    await expect(desktopAside).toHaveAttribute("data-collapsed")

    // The brand in collapsed mode acts as the solitary toggle button
    const brandToggle = desktopAside.querySelector(
      'button[data-sidebar="brand-collapsed-toggle"]'
    ) as HTMLElement
    await expect(brandToggle).toBeInTheDocument()
    await expect(brandToggle).toHaveAttribute("aria-label", "Expand sidebar")

    // Brand shows the hover collapse icon container
    const hoverIcon = brandToggle.querySelector(
      '[data-testid="sidebar-collapsed-hover-icon"]'
    )
    await expect(hoverIcon).toBeInTheDocument()

    // Clicking the brand toggle triggers expand
    await userEvent.click(brandToggle)
    await expect(desktopAside).toHaveClass("w-64")
  },
}

export const MobileDrawerOpen: Story = {
  render: () => (
    <div className="h-[600px] w-full flex bg-bg text-text">
      <SidebarProvider defaultMobileOpen={true}>
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand
              logo={
                <Image
                  src={iconSvgUrl}
                  alt="Krew"
                  width={32}
                  height={32}
                  fit="contain"
                />
              }
              title="Krew"
            />
          </Sidebar.Header>
          <Sidebar.Nav>
            <Sidebar.Item
              icon={<Icon name="House" size="sm" />}
              label="Mobile Dashboard"
              active
            />
            <Sidebar.Item
              icon={<Icon name="CalendarBlank" size="sm" />}
              label="My Attendance"
            />
          </Sidebar.Nav>
          <Sidebar.Footer>
            <Typography variant="caption-12" color="text-muted">
              v.1.1.1
            </Typography>
          </Sidebar.Footer>
        </Sidebar>
      </SidebarProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const drawerContainer = canvasElement.querySelector(
      '[data-sidebar="mobile-drawer"]'
    ) as HTMLElement
    await expect(drawerContainer).toHaveAttribute("data-mobile-open")
    await expect(drawerContainer).toHaveClass("opacity-100")

    const backdrop = canvasElement.querySelector(
      '[data-testid="sidebar-mobile-backdrop"]'
    ) as HTMLElement
    await expect(backdrop).toBeInTheDocument()

    const mobileAside = canvasElement.querySelector(
      'aside[aria-label="Mobile Navigation"]'
    ) as HTMLElement
    await expect(mobileAside).toHaveClass("translate-x-0")
    const canvas = within(mobileAside)
    await expect(canvas.getByText("Mobile Dashboard")).toBeInTheDocument()

    // Clicking backdrop closes mobile drawer
    await userEvent.click(backdrop)
    await expect(mobileAside).toHaveClass("-translate-x-full")
  },
}

export const MobileTriggerToggle: Story = {
  render: () => (
    <div className="h-[600px] w-full flex flex-col bg-bg text-text p-4">
      <SidebarProvider defaultMobileOpen={false}>
        <div className="flex items-center gap-3">
          <Sidebar.Trigger />
          <Typography variant="body-14">Mobile Header Bar</Typography>
        </div>
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand
              logo={
                <Image
                  src={iconSvgUrl}
                  alt="Krew"
                  width={32}
                  height={32}
                  fit="contain"
                />
              }
              title="Krew"
            />
          </Sidebar.Header>
          <Sidebar.Nav>
            <Sidebar.Item
              icon={<Icon name="House" size="sm" />}
              label="Home"
              active
            />
          </Sidebar.Nav>
        </Sidebar>
      </SidebarProvider>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const mobileTrigger = canvasElement.querySelector(
      '[data-sidebar="mobile-trigger"]'
    ) as HTMLElement
    await expect(mobileTrigger).toBeInTheDocument()

    // Initially closed
    const mobileAside = canvasElement.querySelector(
      'aside[aria-label="Mobile Navigation"]'
    ) as HTMLElement
    await expect(mobileAside).toHaveClass("-translate-x-full")

    // Clicking mobile trigger opens drawer
    await userEvent.click(mobileTrigger)
    await expect(mobileAside).toHaveClass("translate-x-0")
  },
}

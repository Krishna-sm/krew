"use client"

import { Avatar } from "@/components/avatar"
import { Image } from "@/components/image"
import { authClient, authSession } from "@/lib/use-auth"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Playground } from "@krew/ui/components/playground"
import { Popover } from "@krew/ui/components/popover"
import { Sidebar, SidebarProvider } from "@krew/ui/components/sidebar"
import { Topbar } from "@krew/ui/components/topbar"
import { Typography } from "@krew/ui/components/typography"
import { useRouter } from "next/navigation"
import * as React from "react"

const APPROVALS_COUNT = 5
const LEAVES_COUNT = 2
const SYSTEM_LABEL = "System"
const SYSTEM_VERSION = "v.1.1.1"

const USER_PROFILE = {
  name: "Alex Morgan",
  email: "alex.morgan@krew.work",
  role: "People Ops Lead",
  ariaLabel: "AM Alex Morgan profile menu",
  viewProfile: "View Profile",
  settings: "Account Settings",
  signOut: "Sign out",
} as const

export interface AppShellProps {
  children?: React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const router = useRouter()
  const [activeTab, setActiveTab] = React.useState("overview")
  const { user } = authSession()

  const userName = user?.name || USER_PROFILE.name
  const userEmail = user?.email || USER_PROFILE.email
  const userImage = user?.image ?? undefined

  const handleSignOut = async () => {
    try {
      await authClient.signOut()
    } finally {
      router.push("/login")
    }
  }

  return (
    <div className="flex min-h-dvh w-screen flex-col bg-bg text-text antialiased md:h-dvh md:flex-row md:overflow-hidden">
      <SidebarProvider defaultCollapsed={false}>
        {/* Desktop Sidebar + Mobile Off-Canvas Drawer */}
        <Sidebar>
          <Sidebar.Header>
            <Sidebar.Brand
              logo={
                <Image
                  src="/brand/krew-icon.svg"
                  alt="Krew"
                  width={32}
                  height={32}
                  fit="contain"
                  placeholder={null}
                />
              }
              title="Krew"
              subtitle="Product & Engineering"
            />
            {/* Desktop collapse toggle; closes drawer inside mobile view */}
            <Sidebar.Trigger />
          </Sidebar.Header>

          <Sidebar.Nav>
            <Sidebar.Item
              icon={<Icon name="House" size="sm" />}
              label="Overview"
              active={activeTab === "overview"}
              onClick={() => setActiveTab("overview")}
            />

            <Sidebar.Group
              icon={<Icon name="Users" size="sm" />}
              label="People"
              defaultOpen
            >
              <Sidebar.SubItem
                label="Directory"
                active={activeTab === "directory"}
                onClick={() => setActiveTab("directory")}
              />
              <Sidebar.SubItem
                label="Departments"
                active={activeTab === "departments"}
                onClick={() => setActiveTab("departments")}
              />
              <Sidebar.SubItem
                label="Contractors"
                active={activeTab === "contractors"}
                onClick={() => setActiveTab("contractors")}
              />
            </Sidebar.Group>

            <Sidebar.Group
              icon={<Icon name="CalendarBlank" size="sm" />}
              label="Attendance"
              defaultOpen
            >
              <Sidebar.SubItem
                label="Daily Logs"
                active={activeTab === "daily-logs"}
                onClick={() => setActiveTab("daily-logs")}
              />
              <Sidebar.SubItem
                label="Approvals"
                active={activeTab === "approvals"}
                onClick={() => setActiveTab("approvals")}
                badge={<Badge variant="warning">{APPROVALS_COUNT}</Badge>}
              />
            </Sidebar.Group>

            <Sidebar.Item
              icon={<Icon name="Plane" size="sm" />}
              label="Leaves"
              badge={<Badge variant="info">{LEAVES_COUNT}</Badge>}
              active={activeTab === "leaves"}
              onClick={() => setActiveTab("leaves")}
            />

            <Sidebar.Item
              icon={<Icon name="Settings" size="sm" />}
              label="Settings"
              active={activeTab === "settings"}
              onClick={() => setActiveTab("settings")}
            />
          </Sidebar.Nav>

          <Sidebar.Footer>
            <div className="flex w-full items-center justify-between">
              <Typography variant="caption-12" color="text-muted">
                {SYSTEM_LABEL}
              </Typography>
              <Typography
                variant="caption-12"
                color="text-muted"
                className="font-mono"
              >
                {SYSTEM_VERSION}
              </Typography>
            </div>
          </Sidebar.Footer>
        </Sidebar>

        {/* Main Column: Topbar + Pure Playground Wrapper */}
        <div className="flex flex-1 flex-col min-w-0 md:h-full md:overflow-hidden">
          {/* Topbar: Sticky on mobile (< md), fixed chrome on desktop */}
          <Topbar className="sticky top-0 z-20">
            <Topbar.Left>
              {/* Only renders on mobile (< md); hidden on desktop (md+) to prevent duplicate collapse icon */}
              <Sidebar.MobileTrigger />
            </Topbar.Left>

            <Topbar.Right>
              <Button
                variant="ghost"
                size="sm"
                aria-label="Notifications"
                className="size-8 p-0"
              >
                <Icon name="Bell" size="sm" />
              </Button>

              <Popover.Root>
                <Popover.Trigger
                  aria-label={USER_PROFILE.ariaLabel}
                  className="relative inline-flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-brand/40 transition-transform active:scale-95 cursor-pointer"
                >
                  <Avatar name={userName} src={userImage} size="sm" />
                </Popover.Trigger>
                <Popover.Portal>
                  <Popover.Positioner side="bottom" align="end" sideOffset={6}>
                    <Popover.Popup className="w-56 p-1 rounded-xl border border-border bg-surface text-text shadow-xl outline-none">
                      {/* User Info Header */}
                      <div className="px-2.5 py-2">
                        <Typography
                          variant="body-14-medium"
                          className="font-medium text-text truncate"
                        >
                          {userName}
                        </Typography>
                        <Typography
                          variant="caption-12"
                          color="text-muted"
                          className="truncate text-[11px]"
                        >
                          {userEmail}
                        </Typography>
                      </div>

                      <div className="my-1 border-t border-border" />

                      {/* Menu Actions */}
                      <div className="space-y-0.5">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start h-8 px-2 gap-2.5 rounded-lg text-body-14 font-normal text-text-muted hover:text-text hover:bg-bg transition-colors"
                        >
                          <Icon name="User" size="sm" />
                          <Typography as="span" variant="body-14">
                            {USER_PROFILE.viewProfile}
                          </Typography>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="w-full justify-start h-8 px-2 gap-2.5 rounded-lg text-body-14 font-normal text-text-muted hover:text-text hover:bg-bg transition-colors"
                        >
                          <Icon name="Settings" size="sm" />
                          <Typography as="span" variant="body-14">
                            {USER_PROFILE.settings}
                          </Typography>
                        </Button>
                      </div>

                      <div className="my-1 border-t border-border" />

                      {/* Sign Out Option */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSignOut}
                        className="w-full justify-start h-8 px-2 gap-2.5 rounded-lg text-body-14 font-normal text-status-rejected hover:bg-status-rejected-bg hover:text-status-rejected transition-colors"
                      >
                        <Icon name="LogOut" size="sm" />
                        <Typography
                          as="span"
                          variant="body-14"
                          className="text-status-rejected"
                        >
                          {USER_PROFILE.signOut}
                        </Typography>
                      </Button>
                    </Popover.Popup>
                  </Popover.Positioner>
                </Popover.Portal>
              </Popover.Root>
            </Topbar.Right>
          </Topbar>

          {/* Playground: Pure layout canvas wrapper */}
          <Playground
            variant="framed"
            className="overflow-visible md:overflow-hidden"
          >
            {children}
          </Playground>
        </div>
      </SidebarProvider>
    </div>
  )
}

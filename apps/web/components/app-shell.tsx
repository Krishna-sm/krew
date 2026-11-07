"use client"

import { Avatar } from "@/components/avatar"
import { Image } from "@/components/image"
import {
  isGroupActive,
  isNavGroup,
  isRouteActive,
  NAVIGATION_ROUTES,
} from "@/components/navigation-route"
import { useTheme } from "@/lib/theme"
import { authClient, authSession } from "@/lib/use-auth"
import { useT } from "@krew/locals/client"
import { Badge } from "@krew/ui/components/badge"
import { Button } from "@krew/ui/components/button"
import { Icon } from "@krew/ui/components/icon"
import { Playground } from "@krew/ui/components/playground"
import { Popover } from "@krew/ui/components/popover"
import {
  Sidebar,
  SidebarProvider,
  useSidebar,
} from "@krew/ui/components/sidebar"
import { Switch } from "@krew/ui/components/switch"
import { Topbar } from "@krew/ui/components/topbar"
import { Typography } from "@krew/ui/components/typography"
import { usePathname, useRouter } from "next/navigation"
import * as React from "react"

const SYSTEM_LABEL = "System"
const SYSTEM_VERSION = "v.1.1.1"

const USER_PROFILE = {
  name: "Alex Morgan",
  email: "alex.morgan@krew.work",
  role: "People Ops Lead",
  ariaLabel: "AM Alex Morgan profile menu",
} as const

function SidebarNavRoutes() {
  const router = useRouter()
  const pathname = usePathname()
  const { closeMobile } = useSidebar()

  const handleNavigate = (href: string) => {
    closeMobile()
    router.push(href)
  }

  return (
    <Sidebar.Nav>
      {NAVIGATION_ROUTES.map((route) => {
        if (isNavGroup(route)) {
          const groupActive = isGroupActive(pathname, route)
          return (
            <Sidebar.Group
              key={route.id}
              icon={
                route.icon ? <Icon name={route.icon} size="sm" /> : undefined
              }
              label={route.label}
              defaultOpen={route.defaultOpen ?? groupActive}
              active={groupActive}
            >
              {route.items.map((subItem) => {
                const active = isRouteActive(
                  pathname,
                  subItem.href,
                  subItem.exact
                )
                return (
                  <Sidebar.SubItem
                    key={subItem.id}
                    label={subItem.label}
                    active={active}
                    badge={
                      subItem.badge !== undefined ? (
                        <Badge variant="info">{subItem.badge}</Badge>
                      ) : undefined
                    }
                    onClick={() => handleNavigate(subItem.href)}
                  />
                )
              })}
            </Sidebar.Group>
          )
        }

        const active = isRouteActive(pathname, route.href, route.exact)
        return (
          <Sidebar.Item
            key={route.id}
            icon={route.icon ? <Icon name={route.icon} size="sm" /> : undefined}
            label={route.label}
            active={active}
            badge={
              route.badge !== undefined ? (
                <Badge variant="info">{route.badge}</Badge>
              ) : undefined
            }
            onClick={() => handleNavigate(route.href)}
          />
        )
      })}
    </Sidebar.Nav>
  )
}

export interface AppShellProps {
  children?: React.ReactNode
  defaultProfileMenuOpen?: boolean
}

export function AppShell({
  children,
  defaultProfileMenuOpen = false,
}: AppShellProps) {
  const router = useRouter()
  const { user } = authSession()
  const { t } = useT()
  const { isDark, setTheme, toggleTheme } = useTheme()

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

          <React.Suspense fallback={<Sidebar.Nav />}>
            <SidebarNavRoutes />
          </React.Suspense>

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

              <Popover.Root defaultOpen={defaultProfileMenuOpen}>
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
                          role="menuitem"
                          className="w-full justify-start h-8 px-2 gap-2.5 rounded-lg text-body-14 font-normal text-text-muted hover:text-text hover:bg-bg transition-colors"
                        >
                          <Icon name="User" size="sm" />
                          <Typography as="span" variant="body-14">
                            {t("common.profile.viewProfile")}
                          </Typography>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          role="menuitem"
                          className="w-full justify-start h-8 px-2 gap-2.5 rounded-lg text-body-14 font-normal text-text-muted hover:text-text hover:bg-bg transition-colors"
                        >
                          <Icon name="Settings" size="sm" />
                          <Typography as="span" variant="body-14">
                            {t("common.tabs.settings")}
                          </Typography>
                        </Button>

                        <div className="flex w-full items-center justify-between h-8 px-2 rounded-lg text-text-muted hover:text-text hover:bg-bg transition-colors select-none">
                          <div
                            onClick={toggleTheme}
                            className="flex flex-1 items-center gap-2.5 text-left outline-none cursor-pointer"
                          >
                            <Icon name={isDark ? "Moon" : "Sun"} size="sm" />
                            <Typography as="span" variant="body-14">
                              {t("common.theme.dark")}
                            </Typography>
                          </div>
                          <Switch
                            id="theme-toggle-switch"
                            checked={isDark}
                            onCheckedChange={(checked) =>
                              setTheme(checked ? "dark" : "light")
                            }
                            accessibilityLabel={t("common.theme.dark")}
                          />
                        </div>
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
                          {t("common.actions.signOut")}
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

import type { IconName } from "@krew/ui/components/icon"

export type WebRoutePath =
  | "/"
  | "/departments"
  | `/departments/${string}`
  | "/employees"
  | "/employees/add"
  | `/employees/${string}`
  | `/employees/${string}/edit`
  | "/roles"
  | "/settings/calendar"
  | "/settings/theme"
  | (string & {})

export interface NavItemConfig {
  readonly id: string
  readonly label: string
  readonly href: WebRoutePath
  readonly icon?: IconName
  readonly badge?: string | number
  readonly exact?: boolean
}

export interface NavGroupConfig {
  readonly id: string
  readonly label: string
  readonly icon?: IconName
  readonly items: readonly NavItemConfig[]
  readonly defaultOpen?: boolean
}

export type NavRouteConfig = NavItemConfig | NavGroupConfig

export function isNavGroup(route: NavRouteConfig): route is NavGroupConfig {
  return "items" in route
}

/**
 * Checks whether a navigation item is active given the current pathname.
 */
export function isRouteActive(
  pathname: string,
  href: string,
  exact = false
): boolean {
  if (exact || href === "/") {
    return pathname === href
  }
  return pathname === href || pathname.startsWith(`${href}/`)
}

/**
 * Checks whether any item within a group is currently active.
 */
export function isGroupActive(
  pathname: string,
  group: NavGroupConfig
): boolean {
  return group.items.some((item) =>
    isRouteActive(pathname, item.href, item.exact)
  )
}

/**
 * Main application sidebar navigation routes.
 */
export const NAVIGATION_ROUTES: readonly NavRouteConfig[] = [
  {
    id: "overview",
    label: "Overview",
    href: "/",
    icon: "House",
    exact: true,
  },
  {
    id: "employees",
    label: "Employees",
    href: "/employees",
    icon: "Users",
  },
  {
    id: "departments",
    label: "Departments",
    href: "/departments",
    icon: "UsersThree",
  },
  {
    id: "roles",
    label: "Roles",
    href: "/roles",
    icon: "Lock",
  },
  {
    id: "calendar",
    label: "Calendar",
    href: "/settings/calendar",
    icon: "CalendarBlank",
  },
] as const

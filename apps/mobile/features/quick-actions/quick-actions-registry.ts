import type { QuickActionConfig } from "./types"

export const QUICK_ACTIONS: readonly QuickActionConfig[] = [
  {
    id: "departments",
    icon: "Users",
    label: "department.title",
    href: "/departments",
    permission: {
      resource: "departments",
      action: "view",
    },
  },
  {
    id: "employees",
    icon: "UsersThree",
    label: "employee.title",
    href: "/employees",
    permission: {
      resource: "employees",
      action: "view",
    },
  },
  {
    id: "roles",
    icon: "Lock",
    label: "role.title",
    href: "/roles",
    permission: {
      resource: "roles",
      action: "view",
    },
  },
  {
    id: "holidays",
    icon: "CalendarCheck",
    label: "holiday.mobile.directoryTitle",
    href: "/holidays",
    permission: {
      resource: "holidays",
      action: "view",
    },
  },
] as const

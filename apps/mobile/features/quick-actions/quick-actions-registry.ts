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
] as const

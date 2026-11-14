import { COLOR_TEXT_CLASSES } from "@krew/ui-shared/color"
import { ICON_SIZES, type IconColor, type IconSize } from "@krew/ui-shared/icon"
import type { ColorName } from "@krew/ui-shared/tokens"
import {
  Bell,
  BriefcaseMedical,
  Calendar,
  CalendarCheck,
  Check,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  ChevronUp,
  CircleAlert,
  Clock,
  Coffee,
  Eye,
  EyeOff,
  Filter,
  Heart,
  House,
  ImageOff,
  Info,
  Languages,
  LoaderCircle,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Minus,
  Moon,
  MoreVertical,
  Palette,
  PanelLeft,
  Pencil,
  Plane,
  Plus,
  RotateCw,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash,
  Umbrella,
  User,
  Users,
  X,
  XCircle,
} from "lucide-react"
import type * as React from "react"

import { cn } from "../../lib/utils"

export interface IconDefinition {
  Component: React.ComponentType<{
    size?: number | string
    color?: string
    strokeWidth?: number | string
    className?: string
    "aria-hidden"?: boolean
    "aria-label"?: string
    id?: string
    "data-testid"?: string
  }>
  glyph: string
  action: string
  description: string
}

export const ICON_REGISTRY = {
  House: {
    Component: House,
    glyph: "house",
    action: "Navigate to home space and primary dashboard",
    description: "Primary home silhouette for bottom nav and dashboard",
  },
  CalendarBlank: {
    Component: Calendar,
    glyph: "calendar-blank",
    action: "Open a date picker or show a date field",
    description: "Plain calendar page for date inputs",
  },
  CalendarCheck: {
    Component: CalendarCheck,
    glyph: "calendar-check",
    action: "Log attendance or check-in and view timesheet records",
    description: "Calendar with checkmark for attendance tracking",
  },
  Umbrella: {
    Component: Umbrella,
    glyph: "umbrella",
    action: "Apply for leave and manage time-off balances",
    description: "Umbrella icon representing leave and vacation",
  },
  UsersThree: {
    Component: Users,
    glyph: "users-three",
    action: "Browse company directory and view team members",
    description: "Three people silhouettes for company and team directory",
  },
  Plus: {
    Component: Plus,
    glyph: "plus",
    action: "Create new item, request leave, or post kudos",
    description: "Plus sign for creation actions",
  },
  Minus: {
    Component: Minus,
    glyph: "minus",
    action: "Indicate indeterminate or partial selection state",
    description: "Horizontal dash for indeterminate checkbox state",
  },
  Check: {
    Component: Check,
    glyph: "check",
    action: "Approve request, mark completed, or confirm action",
    description: "Checkmark for approvals and confirmations",
  },
  CheckCircle: {
    Component: CheckCircle,
    glyph: "check-circle",
    action: "Confirm completed task or punch-in success",
    description: "Enclosed checkmark for success states",
  },
  X: {
    Component: X,
    glyph: "x",
    action: "Close modal, cancel action, or reject request",
    description: "Cross icon for dismissal and rejection",
  },
  XCircle: {
    Component: XCircle,
    glyph: "x-circle",
    action: "Dismiss error banner or mark status rejected",
    description: "Enclosed cross for error or rejection states",
  },
  CaretRight: {
    Component: ChevronRight,
    glyph: "caret-right",
    action: "Drill into row details or advance next step",
    description: "Right-pointing chevron indicator",
  },
  CaretLeft: {
    Component: ChevronLeft,
    glyph: "caret-left",
    action: "Navigate back to previous screen or step",
    description: "Left-pointing chevron for backward navigation",
  },
  CaretDown: {
    Component: ChevronDown,
    glyph: "caret-down",
    action: "Expand dropdown menu or bottom sheet picker",
    description: "Down-pointing chevron for expandable disclosures",
  },
  CaretUp: {
    Component: ChevronUp,
    glyph: "caret-up",
    action: "Collapse disclosure panel or sort descending",
    description: "Up-pointing chevron for collapsing panels",
  },
  CaretDoubleRight: {
    Component: ChevronsRight,
    glyph: "caret-double-right",
    action: "Swipe to confirm check-in or quick skip forward",
    description: "Double right chevron for swipe slider knob",
  },
  BellSimple: {
    Component: Bell,
    glyph: "bell-simple",
    action: "Open notifications tray and announcements",
    description: "Notification bell icon with unread badge support",
  },
  Heart: {
    Component: Heart,
    glyph: "heart",
    action: "React to peer kudos and give appreciation",
    description: "Heart silhouette for praise reactions and likes",
  },
  Coffee: {
    Component: Coffee,
    glyph: "coffee",
    action: "Apply for casual leave or break time",
    description: "Coffee cup for casual leave and rest breaks",
  },
  FirstAid: {
    Component: BriefcaseMedical,
    glyph: "first-aid",
    action: "Apply for sick leave or view health benefits",
    description: "Medical kit for sick leave and health care",
  },
  AirplaneTilt: {
    Component: Plane,
    glyph: "airplane-tilt",
    action: "Apply for earned leave or vacation travel",
    description: "Airplane silhouette for vacation and earned leave",
  },
  ArrowsClockwise: {
    Component: RotateCw,
    glyph: "arrows-clockwise",
    action: "Claim compensatory off or refresh data sync",
    description: "Clockwise circular arrows for comp-off and refresh",
  },
  Clock: {
    Component: Clock,
    glyph: "clock",
    action: "View shift hours, overtime, and work schedule",
    description: "Clock face for time entries and schedule tracking",
  },
  Search: {
    Component: Search,
    glyph: "search",
    action: "Search directory, leave requests, and policies",
    description: "Magnifying glass for global and in-page search",
  },
  Filter: {
    Component: Filter,
    glyph: "filter",
    action: "Filter records by department, status, or date range",
    description: "Funnel icon for query filter controls",
  },
  Sun: {
    Component: Sun,
    glyph: "sun",
    action: "Switch to light visual theme",
    description: "Sun icon representing day and light mode",
  },
  Moon: {
    Component: Moon,
    glyph: "moon",
    action: "Switch to dark visual theme",
    description: "Crescent moon representing night and dark mode",
  },
  Gear: {
    Component: Settings,
    glyph: "gear",
    action: "Open workspace preferences and user settings",
    description: "Cog gear for configuration and preferences",
  },
  User: {
    Component: User,
    glyph: "user",
    action: "View employee profile, contact info, and documents",
    description: "Single user silhouette for profile avatar",
  },
  ImageBroken: {
    Component: ImageOff,
    glyph: "image-off",
    action: "Show that an image or photo failed to load",
    description: "Crossed-out picture frame for a broken image",
  },
  Sparkle: {
    Component: Sparkles,
    glyph: "sparkle",
    action: "Highlight AI insights, peer praise, and celebrations",
    description: "Four-point sparkles for kudos and smart features",
  },
  ChatTeardrop: {
    Component: MessageSquare,
    glyph: "chat-teardrop",
    action: "Submit anonymous feedback or 1-on-1 meeting notes",
    description: "Chat bubble for peer feedback and dialogue",
  },
  Users: {
    Component: Users,
    glyph: "users",
    action: "Browse company directory and view team members",
    description: "Three people silhouettes for company and team directory",
  },
  ChevronRight: {
    Component: ChevronRight,
    glyph: "chevron-right",
    action: "Drill into row details or advance next step",
    description: "Right-pointing chevron indicator",
  },
  ChevronLeft: {
    Component: ChevronLeft,
    glyph: "chevron-left",
    action: "Navigate back to previous screen or step",
    description: "Left-pointing chevron for backward navigation",
  },
  ChevronDown: {
    Component: ChevronDown,
    glyph: "chevron-down",
    action: "Expand dropdown menu or bottom sheet picker",
    description: "Down-pointing chevron for expandable disclosures",
  },
  ChevronUp: {
    Component: ChevronUp,
    glyph: "chevron-up",
    action: "Collapse disclosure panel or sort descending",
    description: "Up-pointing chevron for collapsing panels",
  },
  ChevronsRight: {
    Component: ChevronsRight,
    glyph: "chevrons-right",
    action: "Swipe to confirm check-in or quick skip forward",
    description: "Double right chevron for swipe slider knob",
  },
  Bell: {
    Component: Bell,
    glyph: "bell",
    action: "Open notifications tray and announcements",
    description: "Notification bell icon with unread badge support",
  },
  Plane: {
    Component: Plane,
    glyph: "plane",
    action: "Apply for earned leave or vacation travel",
    description: "Airplane silhouette for vacation and earned leave",
  },
  Settings: {
    Component: Settings,
    glyph: "settings",
    action: "Open workspace preferences and user settings",
    description: "Cog gear for configuration and preferences",
  },
  Sparkles: {
    Component: Sparkles,
    glyph: "sparkles",
    action: "Highlight AI insights, peer praise, and celebrations",
    description: "Four-point sparkles for kudos and smart features",
  },
  MessageSquare: {
    Component: MessageSquare,
    glyph: "message-square",
    action: "Submit anonymous feedback or 1-on-1 meeting notes",
    description: "Chat bubble for peer feedback and dialogue",
  },
  Envelope: {
    Component: Mail,
    glyph: "envelope",
    action: "Send email, message, or view mail notifications",
    description: "Envelope silhouette for email and messaging",
  },
  WarningCircle: {
    Component: CircleAlert,
    glyph: "warning-circle",
    action: "Indicate validation error or warning alert",
    description: "Circle with exclamation mark for warning or error states",
  },
  Loader: {
    Component: LoaderCircle,
    glyph: "loader",
    action: "Show that work is in progress, such as saving or syncing",
    description: "Open circle that spins while something loads",
  },
  Info: {
    Component: Info,
    glyph: "info",
    action: "Share a neutral tip or background detail",
    description: "Circle with a lowercase i for informational notes",
  },
  Eye: {
    Component: Eye,
    glyph: "eye",
    action: "Reveal sensitive text or password",
    description: "Open eye for show password",
  },
  EyeSlash: {
    Component: EyeOff,
    glyph: "eye-slash",
    action: "Mask sensitive text or password",
    description: "Slashed eye for hide password",
  },
  PencilSimple: {
    Component: Pencil,
    glyph: "pencil-simple",
    action: "Edit a value already entered",
    description: "Pencil for editing a field or detail",
  },
  Menu: {
    Component: Menu,
    glyph: "menu",
    action: "Toggle mobile navigation drawer",
    description: "Three horizontal bars for responsive hamburger navigation",
  },
  SidebarSimple: {
    Component: PanelLeft,
    glyph: "sidebar-simple",
    action: "Collapse or expand workspace navigation rail",
    description:
      "Panel with left sidebar column representing desktop sidebar collapse",
  },
  PanelLeft: {
    Component: PanelLeft,
    glyph: "panel-left",
    action: "Collapse or expand sidebar",
    description: "Sidebar panel collapse and expand icon",
  },
  LogOut: {
    Component: LogOut,
    glyph: "log-out",
    action: "Sign out of active account session",
    description: "Door with outward arrow representing sign out",
  },
  Lock: {
    Component: Lock,
    glyph: "lock",
    action: "Indicate a locked or protected item",
    description: "Padlock silhouette representing locked or read-only items",
  },
  DotsThreeVertical: {
    Component: MoreVertical,
    glyph: "dots-three-vertical",
    action: "More options menu",
    description: "Three vertical dots indicating contextual actions menu",
  },
  Palette: {
    Component: Palette,
    glyph: "palette",
    action: "Change visual theme or accent color",
    description: "Artist palette for theme preferences",
  },
  Languages: {
    Component: Languages,
    glyph: "languages",
    action: "Select language or translate",
    description: "Character symbols for language preferences",
  },
  Trash: {
    Component: Trash,
    glyph: "trash",
    action: "Delete an item, record, or resource permanently",
    description: "Trash can icon for delete and removal actions",
  },
} as const satisfies Record<string, IconDefinition>

export type IconName = keyof typeof ICON_REGISTRY

export interface IconProps {
  name: IconName
  size?: IconSize
  color?: IconColor
  className?: string
  strokeWidth?: number
  "aria-hidden"?: boolean
  "aria-label"?: string
  id?: string
  "data-testid"?: string
}

export type SubIconProps = Omit<IconProps, "name">

function IconRoot({
  name,
  size = "md",
  color = "currentColor",
  strokeWidth = 1.5,
  className,
  ...props
}: IconProps) {
  const item = ICON_REGISTRY[name]
  if (!item) {
    throw new Error(`[Icon] Unknown icon: "${String(name)}"`)
  }

  const resolvedSize =
    typeof size === "number" ? size : (ICON_SIZES[size] ?? ICON_SIZES.md)
  const colorClass =
    color !== "currentColor" && color in COLOR_TEXT_CLASSES
      ? COLOR_TEXT_CLASSES[color as ColorName]
      : undefined

  return (
    <item.Component
      size={resolvedSize}
      strokeWidth={strokeWidth}
      color="currentColor"
      aria-hidden={
        props["aria-label"] ? undefined : (props["aria-hidden"] ?? true)
      }
      className={cn("shrink-0", colorClass, className)}
      {...props}
    />
  )
}

export type IconComponent = {
  (props: IconProps): React.ReactElement | null
} & {
  [K in IconName]: (props: SubIconProps) => React.ReactElement | null
}

const subcomponents: Record<
  string,
  (props: SubIconProps) => React.ReactElement | null
> = {}
for (const name of Object.keys(ICON_REGISTRY)) {
  subcomponents[name] = function SubIcon(props: SubIconProps) {
    return IconRoot({ name: name as IconName, ...props })
  }
}

export const Icon: IconComponent = Object.assign(
  IconRoot,
  subcomponents as {
    [K in IconName]: (props: SubIconProps) => React.ReactElement | null
  }
)

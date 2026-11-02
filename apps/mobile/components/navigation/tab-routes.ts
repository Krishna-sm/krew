import type { IconName } from "@krew/ui-native/components/icon"
import type { SFSymbolIcon } from "expo-router/native-tabs"

export interface TabRouteConfig {
  readonly name: "home" | "settings"
  readonly labelKey: "common.tabs.home" | "common.tabs.settings"
  readonly sfSymbol: NonNullable<SFSymbolIcon["sf"]>
  readonly icon: IconName
}

export const TAB_ROUTES: readonly TabRouteConfig[] = [
  {
    name: "home",
    labelKey: "common.tabs.home",
    sfSymbol: { default: "house", selected: "house.fill" },
    icon: "House",
  },
  {
    name: "settings",
    labelKey: "common.tabs.settings",
    sfSymbol: { default: "gearshape", selected: "gearshape.fill" },
    icon: "Settings",
  },
] as const

export interface PlatformTabsProps {
  readonly routes: readonly TabRouteConfig[]
  readonly onTabChange?: (tabName: string) => void
  readonly useNativeIOS?: boolean
}

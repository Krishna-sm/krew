import type { IconName } from "@krew/ui-native/components/icon"
import type { SFSymbolIcon } from "expo-router/native-tabs"

export interface TabRouteConfig {
  readonly name: "home"
  readonly labelKey: "common.tabs.home"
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
] as const

export interface PlatformTabsProps {
  readonly routes: readonly TabRouteConfig[]
  readonly onTabChange?: (tabName: string) => void
  readonly useNativeIOS?: boolean
}

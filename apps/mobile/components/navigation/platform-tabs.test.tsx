import { colors } from "@krew/ui-shared/tokens"
import { Tabs } from "expo-router"
import { NativeTabs } from "expo-router/native-tabs"
import * as React from "react"
import { Platform } from "react-native"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { PlatformTabs } from "./platform-tabs"
import { TAB_ROUTES, type TabRouteConfig } from "./tab-routes"

type TestElement = React.ReactElement<{
  name?: string
  listeners?: { tabPress: () => void }
  children?: React.ReactNode
}>

vi.mock("expo-router", () => {
  const Screen = (props: Record<string, unknown>) =>
    React.createElement("ExpoTabsScreen", props)

  const TabsMock = Object.assign(
    (props: Record<string, unknown>) => React.createElement("ExpoTabs", props),
    { Screen }
  )

  return { Tabs: TabsMock }
})

vi.mock("react-native-safe-area-context", () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => {
      if (key === "common.tabs.home") return "Home"
      if (key === "common.tabs.settings") return "Settings"
      return key
    },
  }),
}))

const mockMultipleRoutes: readonly TabRouteConfig[] = [
  ...TAB_ROUTES,
  {
    name: "settings" as unknown as TabRouteConfig["name"],
    labelKey: "common.tabs.settings" as unknown as TabRouteConfig["labelKey"],
    sfSymbol: { default: "gearshape", selected: "gearshape.fill" },
    icon: "Settings",
  },
]

describe("PlatformTabs Component", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    Platform.OS = "ios"
  })

  describe("when tabItems.length <= 1", () => {
    it("hides tabs on iOS by rendering Tabs with display none and null tabBar", () => {
      Platform.OS = "ios"
      const element = PlatformTabs({
        routes: TAB_ROUTES,
        useNativeIOS: true,
      })

      expect(element.type).toBe(Tabs)
      expect(element.props.screenOptions.tabBarStyle).toEqual({
        display: "none",
      })

      const mockTabBarProps = {
        state: { routes: [{ key: "k-home", name: "home" }], index: 0 },
        emitter: { emit: vi.fn() },
        navigateToTab: vi.fn(),
        insets: { top: 0, right: 0, bottom: 34, left: 0 },
        descriptors: {},
      }
      expect(element.props.tabBar(mockTabBarProps)).toBeNull()
    })

    it("hides tabs on Android by rendering Tabs with display none and null tabBar", () => {
      Platform.OS = "android"
      const element = PlatformTabs({
        routes: TAB_ROUTES,
      })

      expect(element.type).toBe(Tabs)
      expect(element.props.screenOptions.tabBarStyle).toEqual({
        display: "none",
      })

      const mockTabBarProps = {
        state: { routes: [{ key: "k-home", name: "home" }], index: 0 },
        emitter: { emit: vi.fn() },
        navigateToTab: vi.fn(),
        insets: { top: 0, right: 0, bottom: 34, left: 0 },
        descriptors: {},
      }
      expect(element.props.tabBar(mockTabBarProps)).toBeNull()
    })
  })

  describe("when tabItems.length > 1", () => {
    it("renders NativeTabs on iOS when useNativeIOS is true", () => {
      Platform.OS = "ios"
      const onTabChange = vi.fn()
      const element = PlatformTabs({
        routes: mockMultipleRoutes,
        onTabChange,
        useNativeIOS: true,
      })

      expect(element.type).toBe(NativeTabs)
      const children = React.Children.toArray(
        element.props.children
      ) as TestElement[]

      expect(children.length).toBe(2)
      expect(children[0]?.props.name).toBe("home")
      expect(children[1]?.props.name).toBe("settings")

      children[0]?.props.listeners?.tabPress()
      expect(onTabChange).toHaveBeenCalledWith("home")
    })

    it("renders Expo Tabs on Android with floating TabBar and Lucide icons", () => {
      Platform.OS = "android"
      const onTabChange = vi.fn()
      const element = PlatformTabs({
        routes: mockMultipleRoutes,
        onTabChange,
      })

      expect(element.type).toBe(Tabs)
      expect(element.props.screenOptions).toEqual({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: "transparent" },
        tabBarStyle: {
          position: "absolute",
          backgroundColor: "transparent",
          borderTopWidth: 0,
          elevation: 0,
          left: 0,
          right: 0,
          bottom: 0,
        },
      })

      const mockTabBarProps = {
        state: {
          routes: [
            { key: "k-home", name: "home" },
            { key: "k-settings", name: "settings" },
          ],
          index: -1,
        },
        emitter: {
          emit: vi.fn(() => ({ defaultPrevented: false })),
        },
        navigateToTab: vi.fn(),
        insets: { top: 0, right: 0, bottom: 34, left: 0 },
        descriptors: {},
      }

      const container = element.props.tabBar(mockTabBarProps)
      expect(container.props.pointerEvents).toBe("box-none")
      expect(container.props.style).toEqual(
        expect.objectContaining({
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: "center",
          backgroundColor: "transparent",
        })
      )

      const tabBarElement = container.props.children
      expect(tabBarElement.props.activeKey).toBe("home")
      expect(tabBarElement.props.bottomInset).toBe(34)
      expect(tabBarElement.props.items.length).toBe(2)
      expect(tabBarElement.props.items[0].label).toBe("Home")
      expect(tabBarElement.props.items[1].label).toBe("Settings")

      tabBarElement.props.onSelect("home")
      expect(mockTabBarProps.emitter.emit).toHaveBeenCalledWith({
        type: "tabPress",
        target: "k-home",
        canPreventDefault: true,
      })
      expect(mockTabBarProps.navigateToTab).toHaveBeenCalledWith("k-home")
      expect(onTabChange).toHaveBeenCalledWith("home")
    })

    it("renders NativeTabs on iOS by default with theme colors", () => {
      Platform.OS = "ios"
      const element = PlatformTabs({
        routes: mockMultipleRoutes,
      })

      expect(element.type).toBe(NativeTabs)
      expect(element.props).toMatchObject({
        tintColor: colors["brand-text"].light,
        iconColor: {
          default: colors["text-muted"].light,
          selected: colors["brand-text"].light,
        },
        labelStyle: {
          default: { color: colors["text-muted"].light },
          selected: { color: colors["brand-text"].light },
        },
      })
    })

    it("renders Expo Tabs on iOS when useNativeIOS is false", () => {
      Platform.OS = "ios"
      const element = PlatformTabs({
        routes: mockMultipleRoutes,
        useNativeIOS: false,
      })

      expect(element.type).toBe(Tabs)
    })
  })
})

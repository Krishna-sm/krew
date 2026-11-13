import { useT } from "@krew/locals/client"
import { Icon } from "@krew/ui-native/components/icon"
import { TabBar } from "@krew/ui-native/components/tab-bar"
import { colors, type ColorName } from "@krew/ui-shared/tokens"
import { Tabs } from "expo-router"
import { NativeTabs } from "expo-router/native-tabs"
import { Platform, useColorScheme, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

import type { PlatformTabsProps } from "./tab-routes"

export function PlatformTabs({
  routes,
  onTabChange,
  useNativeIOS = true,
}: PlatformTabsProps) {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const scheme = useColorScheme() === "dark" ? "dark" : "light"

  const tabItems = routes.map((route) => ({
    key: route.name,
    label: t(route.labelKey),
    icon: ({ color }: { active: boolean; color: ColorName }) => (
      <Icon name={route.icon} size={20} color={color} />
    ),
  }))

  const showTabs = tabItems.length > 1

  if (Platform.OS === "ios" && useNativeIOS && showTabs) {
    const selected = colors["brand-text"][scheme]
    const muted = colors["text-muted"][scheme]
    return (
      <NativeTabs
        tintColor={selected}
        iconColor={{ default: muted, selected }}
        labelStyle={{
          default: { color: muted },
          selected: { color: selected },
        }}
      >
        {routes.map((route) => (
          <NativeTabs.Trigger
            key={route.name}
            name={route.name}
            listeners={
              onTabChange
                ? { tabPress: () => onTabChange(route.name) }
                : undefined
            }
          >
            <NativeTabs.Trigger.Icon sf={route.sfSymbol} />
            <NativeTabs.Trigger.Label>
              {t(route.labelKey)}
            </NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        ))}
      </NativeTabs>
    )
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: "transparent" },
        tabBarStyle: showTabs
          ? {
              position: "absolute",
              backgroundColor: "transparent",
              borderTopWidth: 0,
              elevation: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }
          : { display: "none" },
      }}
      tabBar={(props) => {
        if (!showTabs) return null

        const activeKey =
          props.state.routes[props.state.index]?.name ?? routes[0]?.name

        return (
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              backgroundColor: "transparent",
            }}
          >
            <TabBar
              items={tabItems}
              tabItems={tabItems}
              activeKey={activeKey}
              bottomInset={props.insets?.bottom ?? insets.bottom}
              onSelect={(key) => {
                const route = props.state.routes.find((r) => r.name === key)
                if (!route) return
                const isFocused =
                  props.state.index === props.state.routes.indexOf(route)
                const event = props.emitter.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                })
                if (!isFocused && !event.defaultPrevented) {
                  props.navigateToTab(route.key)
                  onTabChange?.(key)
                }
              }}
              onLongPress={(key) => {
                const route = props.state.routes.find((r) => r.name === key)
                if (!route) return
                props.emitter.emit({
                  type: "tabLongPress",
                  target: route.key,
                })
              }}
            />
          </View>
        )
      }}
    >
      {routes.map((route) => (
        <Tabs.Screen key={route.name} name={route.name} />
      ))}
    </Tabs>
  )
}

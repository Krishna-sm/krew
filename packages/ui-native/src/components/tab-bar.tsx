import type { ColorName } from "@krew/ui-shared/tokens"
import { springs } from "@krew/ui-shared/tokens"
import * as Haptics from "expo-haptics"
import * as React from "react"
import {
  type LayoutChangeEvent,
  Pressable,
  View,
  type ViewProps,
} from "react-native"
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"

import { Typography } from "./typography"

export interface TabBarItem {
  key: string
  label: string
  icon: (props: { active: boolean; color: ColorName }) => React.ReactNode
  badge?: string | number
  testID?: string
}

export interface TabBarProps extends ViewProps {
  items?: readonly TabBarItem[]
  tabItems?: readonly TabBarItem[]
  activeKey: string
  onSelect: (key: string) => void
  onLongPress?: (key: string) => void
  bottomInset?: number
  className?: string
  testID?: string
}

interface TabBarButtonProps {
  item: TabBarItem
  active: boolean
  hasMeasuredLayout: boolean
  shouldReduceMotion: boolean
  onSelect: (key: string) => void
  onLongPress?: (key: string) => void
  onLayout: (event: LayoutChangeEvent) => void
}

function TabBarButton({
  item,
  active,
  hasMeasuredLayout,
  shouldReduceMotion,
  onSelect,
  onLongPress,
  onLayout,
}: TabBarButtonProps) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const handlePressIn = React.useCallback(() => {
    if (!shouldReduceMotion) {
      scale.value = withSpring(0.92, springs.quick)
    }
  }, [scale, shouldReduceMotion])

  const handlePressOut = React.useCallback(() => {
    if (!shouldReduceMotion) {
      scale.value = withSpring(1, springs.quick)
    }
  }, [scale, shouldReduceMotion])

  const handlePress = React.useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onSelect(item.key)
  }, [item.key, onSelect])

  const handleLongPress = React.useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {})
    onLongPress?.(item.key)
  }, [item.key, onLongPress])

  const color: ColorName = active ? "brand-text" : "text-muted"
  const fallbackBg =
    !hasMeasuredLayout && active ? "bg-brand-soft" : "bg-transparent"

  return (
    <Pressable
      testID={item.testID ?? `tab-bar-item-${item.key}`}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={item.label}
      onPress={handlePress}
      onLongPress={handleLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onLayout={onLayout}
      hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
      className={`z-10 items-center justify-center rounded-chip px-5 py-2 ${fallbackBg}`}
    >
      <Animated.View
        style={animatedStyle}
        className="items-center justify-center"
      >
        <View className="relative items-center justify-center">
          {item.icon({ active, color })}
          {item.badge != null && (
            <View
              testID={`tab-bar-badge-${item.key}`}
              className="absolute -top-1 -right-2.5 min-w-4 items-center justify-center rounded-chip bg-status-rejected px-1 py-0.5"
            >
              <Typography
                variant="caption-12-medium"
                color="surface"
                className="text-center leading-none"
              >
                {String(item.badge)}
              </Typography>
            </View>
          )}
        </View>
        <Typography variant="caption-12-medium" color={color} className="mt-1">
          {item.label}
        </Typography>
      </Animated.View>
    </Pressable>
  )
}

export function TabBar({
  items,
  tabItems: propTabItems,
  activeKey,
  onSelect,
  onLongPress,
  bottomInset = 0,
  className,
  style,
  testID = "tab-bar",
  ...props
}: TabBarProps) {
  const tabItems = propTabItems ?? items ?? []
  if (tabItems.length <= 1) {
    return null
  }

  const shouldReduceMotion = Boolean(useReducedMotion())
  const [layouts, setLayouts] = React.useState<
    Record<string, { x: number; width: number }>
  >({})

  const indicatorX = useSharedValue(0)
  const indicatorWidth = useSharedValue(0)
  const indicatorOpacity = useSharedValue(0)
  const hasInitialized = React.useRef(false)

  const activeLayout = layouts[activeKey]

  React.useEffect(() => {
    if (!activeLayout) return

    if (!hasInitialized.current || shouldReduceMotion) {
      indicatorX.value = activeLayout.x
      indicatorWidth.value = activeLayout.width
      indicatorOpacity.value = 1
      hasInitialized.current = true
    } else {
      indicatorX.value = withSpring(activeLayout.x, springs.fluid)
      indicatorWidth.value = withSpring(activeLayout.width, springs.fluid)
      indicatorOpacity.value = 1
    }
  }, [
    activeKey,
    activeLayout,
    indicatorOpacity,
    indicatorWidth,
    indicatorX,
    shouldReduceMotion,
  ])

  const animatedIndicatorStyle = useAnimatedStyle(() => ({
    width: indicatorWidth.value,
    opacity: indicatorOpacity.value,
    transform: [{ translateX: indicatorX.value }],
  }))

  const containerClass = [
    "relative flex-row items-center self-center rounded-chip border border-border bg-surface p-1.5",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      className={containerClass}
      style={[{ marginBottom: Math.max(bottomInset, 8) + 8 }, style]}
      {...props}
    >
      <Animated.View
        testID="tab-bar-indicator"
        pointerEvents="none"
        className="absolute top-1.5 bottom-1.5 rounded-chip bg-brand-soft"
        style={animatedIndicatorStyle}
      />
      {tabItems.map((item) => (
        <TabBarButton
          key={item.key}
          item={item}
          active={activeKey === item.key}
          hasMeasuredLayout={Boolean(activeLayout)}
          shouldReduceMotion={shouldReduceMotion}
          onSelect={onSelect}
          onLongPress={onLongPress}
          onLayout={(e) => {
            const { x, width } = e.nativeEvent.layout
            setLayouts((prev) => {
              const current = prev[item.key]
              if (current && current.x === x && current.width === width) {
                return prev
              }
              return { ...prev, [item.key]: { x, width } }
            })
          }}
        />
      ))}
    </View>
  )
}

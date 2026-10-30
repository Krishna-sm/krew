import {
  createToastApi,
  createToastStore,
  type Toast,
  type ToastStatusVariant,
} from "@krew/ui-shared/toast"
import { springs, typography } from "@krew/ui-shared/tokens"
import * as React from "react"
import {
  AccessibilityInfo,
  ActivityIndicator,
  Keyboard,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"
import { useScreenReaderEnabled } from "../hooks/use-screen-reader-enabled"
import {
  edgeOffset,
  inverseColors,
  isSwipeDismiss,
  swipeTranslation,
  TOAST_GAP,
  TOAST_GUTTER,
  TOAST_POSITIONS,
  TOAST_SCREEN_READER_SCALE,
  toastAnnouncement,
  type ToastInsets,
  type ToastPosition,
} from "../internal/toast"
import { Button } from "./button"
import { ICON_REGISTRY, type IconName } from "./icon"

const store = createToastStore<ToastPosition>("bottom", { maxVisible: 1 })

export const toast = createToastApi(store)

const VARIANT_ICONS: Record<ToastStatusVariant, IconName> = {
  success: "CheckCircle",
  info: "Info",
  warning: "WarningCircle",
  error: "XCircle",
}

const NO_INSETS: ToastInsets = { top: 0, bottom: 0 }
const ENTER_DISTANCE = 24
const TOAST_LAYER = 1000

const styles = StyleSheet.create({
  inverted: { backgroundColor: "transparent" },
})

const textStyles = StyleSheet.create({
  title: {
    fontSize: typography["body-14-medium"].fontSize,
    lineHeight: typography["body-14-medium"].lineHeight,
    fontFamily: typography["body-14-medium"].nativeFontFamily,
  },
  body: {
    fontSize: typography["body-14"].fontSize,
    lineHeight: typography["body-14"].lineHeight,
    fontFamily: typography["body-14"].nativeFontFamily,
  },
})

export interface ToasterProps {
  position?: ToastPosition
  insets?: ToastInsets
}

function useKeyboardHeight(): number {
  const [height, setHeight] = React.useState(0)
  React.useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", (event) =>
      setHeight(event.endCoordinates.height)
    )
    const hide = Keyboard.addListener("keyboardDidHide", () => setHeight(0))
    return () => {
      show.remove()
      hide.remove()
    }
  }, [])
  return height
}

export function Toaster({
  position = "bottom",
  insets = NO_INSETS,
}: ToasterProps) {
  const toasts = React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot
  )
  const screenReader = useScreenReaderEnabled()
  const keyboardHeight = useKeyboardHeight()

  React.useEffect(
    () =>
      store.mount(position, {
        durationScale: screenReader ? TOAST_SCREEN_READER_SCALE : 1,
      }),
    [position, screenReader]
  )

  return (
    <View
      testID="toaster"
      pointerEvents="box-none"
      style={[
        StyleSheet.absoluteFill,
        { zIndex: TOAST_LAYER, elevation: TOAST_LAYER },
      ]}
    >
      {TOAST_POSITIONS.map((stackPosition) => (
        <ToastStack
          key={stackPosition}
          position={stackPosition}
          offset={edgeOffset(stackPosition, insets, keyboardHeight)}
          toasts={toasts.filter(
            (item) => store.positionOf(item) === stackPosition
          )}
        />
      ))}
    </View>
  )
}

function ToastStack({
  position,
  offset,
  toasts,
}: {
  position: ToastPosition
  offset: number
  toasts: readonly Toast<ToastPosition>[]
}) {
  return (
    <View
      testID={`toast-stack-${position}`}
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: TOAST_GUTTER,
        right: TOAST_GUTTER,
        [position]: offset,
        flexDirection: position === "top" ? "column-reverse" : "column",
        gap: TOAST_GAP,
      }}
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} toast={item} position={position} />
      ))}
    </View>
  )
}

function ToastCard({
  toast: item,
  position,
}: {
  toast: Toast<ToastPosition>
  position: ToastPosition
}) {
  const scheme = useColorScheme() === "dark" ? "dark" : "light"
  const palette = inverseColors(scheme)
  const reduceMotion = useReducedMotion()
  const shown = !item.closing
  const edge = position === "top" ? -1 : 1

  const translateY = useSharedValue(reduceMotion ? 0 : edge * ENTER_DISTANCE)
  const opacity = useSharedValue(0)
  const swipeX = useSharedValue(0)
  const swipeY = useSharedValue(0)

  React.useEffect(() => {
    const target = shown || reduceMotion ? 0 : edge * ENTER_DISTANCE
    translateY.value = reduceMotion ? target : withSpring(target, springs.quick)
    opacity.value = withTiming(shown ? 1 : 0, { duration: 200 })
  }, [edge, opacity, reduceMotion, shown, translateY])

  const announcement = toastAnnouncement(item)
  React.useEffect(() => {
    AccessibilityInfo.announceForAccessibility(announcement)
  }, [item.id, announcement])

  const dismiss = React.useCallback(() => store.dismiss(item.id), [item.id])

  const swipe = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .activeOffsetY([-12, 12])
    .onUpdate(({ translationX, translationY }) => {
      const next = swipeTranslation(position, translationX, translationY)
      swipeX.value = next.x
      swipeY.value = next.y
    })
    .onEnd((event) => {
      if (isSwipeDismiss(position, event)) {
        scheduleOnRN(dismiss)
        return
      }
      swipeX.value = withSpring(0, springs.quick)
      swipeY.value = withSpring(0, springs.quick)
    })

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateX: swipeX.value },
      { translateY: translateY.value + swipeY.value },
    ],
  }))

  const variant =
    item.variant === "neutral" || item.variant === "loading"
      ? undefined
      : item.variant
  const VariantIcon = variant
    ? ICON_REGISTRY[VARIANT_ICONS[variant]].Component
    : undefined
  const hasIcon = item.variant !== "neutral"
  const CloseIcon = ICON_REGISTRY.X.Component

  return (
    <GestureDetector gesture={swipe}>
      <Animated.View
        testID={`toast-${item.id}`}
        pointerEvents={item.closing ? "none" : "auto"}
        className="flex-row items-start gap-1 rounded-toast border p-4 shadow-lg"
        style={[
          { backgroundColor: palette.surface, borderColor: palette.border },
          item.closing && {
            position: "absolute",
            left: 0,
            right: 0,
            [position]: 0,
          },
          cardStyle,
        ]}
      >
        <View
          accessible
          accessibilityRole={variant === "error" ? "alert" : "text"}
          accessibilityState={{ busy: item.variant === "loading" }}
          accessibilityLabel={announcement}
          accessibilityActions={[{ name: "escape", label: "Dismiss" }]}
          onAccessibilityAction={dismiss}
          onAccessibilityEscape={dismiss}
          className="min-w-0 flex-1"
        >
          <View className="flex-row items-center gap-3">
            {item.variant === "loading" && (
              <ActivityIndicator
                testID="toast-icon"
                size="small"
                color={palette.muted}
              />
            )}
            {VariantIcon && variant && (
              <VariantIcon
                testID="toast-icon"
                size={20}
                strokeWidth={1.5}
                color={palette.icon(variant)}
              />
            )}
            <Text
              numberOfLines={1}
              style={[textStyles.title, { color: palette.text, flex: 1 }]}
            >
              {item.title}
            </Text>
          </View>
          {item.description && (
            <Text
              numberOfLines={2}
              style={[
                textStyles.body,
                { color: palette.muted, paddingLeft: hasIcon ? 32 : 0 },
              ]}
            >
              {item.description}
            </Text>
          )}
        </View>
        {item.action && (
          <Button
            variant="ghost"
            accessibilityLabel={item.action.label}
            onPress={() => store.runAction(item.id)}
            className="-my-3 px-3"
            style={styles.inverted}
          >
            <Text style={[textStyles.title, { color: palette.action }]}>
              {item.action.label}
            </Text>
          </Button>
        )}
        {item.dismissible && (
          <Button
            variant="ghost"
            accessibilityLabel="Dismiss"
            onPress={dismiss}
            className="-my-3 -mr-3 size-11 px-0"
            style={styles.inverted}
          >
            <CloseIcon size={16} strokeWidth={1.5} color={palette.muted} />
          </Button>
        )}
      </Animated.View>
    </GestureDetector>
  )
}

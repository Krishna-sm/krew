import { colors, springs } from "@krew/ui-shared/tokens"
import * as Haptics from "expo-haptics"
import * as React from "react"
import {
  Platform,
  Switch as RNSwitch,
  StyleSheet,
  useColorScheme,
} from "react-native"
import * as RNGH from "react-native-gesture-handler"
import Animated, {
  cancelAnimation,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated"
import { scheduleOnRN } from "react-native-worklets"

const { GestureDetector } = RNGH
type GestureBuilder = typeof RNGH.Gesture
const Gesture: GestureBuilder = (RNGH as { Gesture: GestureBuilder }).Gesture

export interface SwitchProps {
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  disabled?: boolean
  name?: string
  value?: string
  id?: string
  className?: string
  testID?: string
  accessibilityLabel?: string
  accessibilityHint?: string
}

const TRACK_WIDTH = 44
const TRACK_HEIGHT = 24
const THUMB_SIZE = 20
const TRACK_PADDING = 2
const TRAVEL_DISTANCE = TRACK_WIDTH - THUMB_SIZE - TRACK_PADDING * 2 // 20

const styles = StyleSheet.create({
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: 12,
    padding: TRACK_PADDING,
    justifyContent: "center",
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  disabled: {
    opacity: 0.5,
  },
})

function IOSSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  className,
  testID,
  accessibilityLabel,
  accessibilityHint,
}: SwitchProps) {
  const isControlled = checked !== undefined
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked)
  const isChecked = isControlled ? checked : internalChecked

  const handleValueChange = (nextChecked: boolean) => {
    if (disabled) return
    if (!isControlled) {
      setInternalChecked(nextChecked)
    }
    onCheckedChange?.(nextChecked)
  }

  const isDark = useColorScheme() === "dark"
  const scheme = isDark ? "dark" : "light"

  return (
    <RNSwitch
      value={isChecked}
      onValueChange={handleValueChange}
      disabled={disabled}
      trackColor={{
        false: colors.border[scheme],
        true: colors["brand-strong"][scheme],
      }}
      thumbColor={colors.surface[scheme]}
      ios_backgroundColor={colors.border[scheme]}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      className={className}
    />
  )
}

function AndroidSwitch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  className,
  testID,
  accessibilityLabel,
  accessibilityHint,
}: SwitchProps) {
  const isControlled = checked !== undefined
  const [internalChecked, setInternalChecked] = React.useState(defaultChecked)
  const isChecked = isControlled ? checked : internalChecked

  const handleCheckedChange = (nextChecked: boolean) => {
    if (disabled) return
    if (!isControlled) {
      setInternalChecked(nextChecked)
    }
    onCheckedChange?.(nextChecked)
  }

  const isDark = useColorScheme() === "dark"
  const scheme = isDark ? "dark" : "light"
  const reduceMotion = useReducedMotion()
  const translateX = useSharedValue(isChecked ? TRAVEL_DISTANCE : 0)
  const startX = useSharedValue(0)

  React.useEffect(() => {
    const target = isChecked ? TRAVEL_DISTANCE : 0
    translateX.value = reduceMotion ? target : withSpring(target, springs.quick)
  }, [isChecked, reduceMotion, translateX])

  const notifyChange = (nextChecked: boolean) => {
    Haptics.selectionAsync().catch(() => {})
    handleCheckedChange(nextChecked)
  }

  const panGesture = React.useMemo(
    () =>
      Gesture.Pan()
        .enabled(!disabled)
        .activeOffsetX([-5, 5])
        .failOffsetY([-10, 10])
        .onStart(() => {
          cancelAnimation(translateX)
          startX.value = translateX.value
        })
        .onUpdate((event) => {
          const rawX = startX.value + (event.translationX ?? 0)
          translateX.value = Math.min(Math.max(rawX, 0), TRAVEL_DISTANCE)
        })
        .onEnd((event) => {
          const currentX = translateX.value
          const vel = event.velocityX ?? 0
          const shouldCheck =
            Math.abs(vel) > 300 ? vel > 0 : currentX > TRAVEL_DISTANCE / 2

          const target = shouldCheck ? TRAVEL_DISTANCE : 0
          translateX.value = reduceMotion
            ? target
            : withSpring(target, springs.quick)

          if (shouldCheck !== isChecked) {
            scheduleOnRN(notifyChange, shouldCheck)
          }
        }),
    [disabled, isChecked, notifyChange, reduceMotion, startX, translateX]
  )

  const tapGesture = React.useMemo(
    () =>
      Gesture.Tap()
        .enabled(!disabled)
        .onEnd(() => {
          const nextChecked = !isChecked
          const target = nextChecked ? TRAVEL_DISTANCE : 0
          translateX.value = reduceMotion
            ? target
            : withSpring(target, springs.quick)
          scheduleOnRN(notifyChange, nextChecked)
        }),
    [disabled, isChecked, notifyChange, reduceMotion, translateX]
  )

  const gesture = React.useMemo(
    () => Gesture.Race(panGesture, tapGesture),
    [panGesture, tapGesture]
  )

  const inactiveBg = colors.border[scheme]
  const activeBg = colors["brand-strong"][scheme]

  const animatedTrackStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      translateX.value,
      [0, TRAVEL_DISTANCE],
      [inactiveBg, activeBg]
    ),
  }))

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        testID={testID}
        accessible
        accessibilityRole="switch"
        accessibilityState={{ checked: isChecked, disabled }}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityActions={[{ name: "activate" }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === "activate" && !disabled) {
            notifyChange(!isChecked)
          }
        }}
        hitSlop={{ top: 10, bottom: 10, left: 4, right: 4 }}
        style={[styles.track, animatedTrackStyle, disabled && styles.disabled]}
        className={className}
      >
        <Animated.View
          testID={testID ? `${testID}-thumb` : "switch-thumb"}
          style={[
            styles.thumb,
            animatedThumbStyle,
            { backgroundColor: colors.surface[scheme] },
          ]}
        />
      </Animated.View>
    </GestureDetector>
  )
}

export function Switch(props: SwitchProps) {
  if (Platform.OS === "ios") {
    return <IOSSwitch {...props} />
  }
  return <AndroidSwitch {...props} />
}

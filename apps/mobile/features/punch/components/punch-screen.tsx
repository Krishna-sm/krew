import { NetworkOfflineBanner, useNetworkStatus } from "@/features/network"
import {
  LocationPermissionSheet,
  LocationRequiredView,
  useLocationGate,
} from "@/features/permissions"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { toast } from "@krew/ui-native/components/toast"
import { Typography } from "@krew/ui-native/components/typography"
import {
  Camera,
  Map,
  NativeUserLocation,
} from "@maplibre/maplibre-react-native"
import * as React from "react"
import { ActivityIndicator, useColorScheme, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { type Coordinates, getCurrentCoordinates } from "../current-coordinates"

const MAP_STYLE = {
  light: "https://tiles.openfreemap.org/styles/liberty",
  dark: "https://tiles.openfreemap.org/styles/dark",
} as const

type MapCenter =
  | { state: "locating" }
  | { state: "found"; coordinates: Coordinates }
  | { state: "unavailable" }

function PunchMap() {
  const { t } = useT()
  const scheme = useColorScheme() === "dark" ? "dark" : "light"
  const [center, setCenter] = React.useState<MapCenter>({ state: "locating" })

  const readCenter = React.useCallback(async (): Promise<MapCenter> => {
    try {
      return { state: "found", coordinates: await getCurrentCoordinates() }
    } catch (error) {
      console.warn("[punch]", error)
      return { state: "unavailable" }
    }
  }, [])

  React.useEffect(() => {
    let active = true
    void readCenter().then((next) => {
      if (active) setCenter(next)
    })
    return () => {
      active = false
    }
  }, [readCenter])

  const locate = async () => {
    setCenter({ state: "locating" })
    setCenter(await readCenter())
  }

  switch (center.state) {
    case "locating":
      return (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator />
        </View>
      )
    case "unavailable":
      return (
        <View
          testID="punch-map-unavailable"
          className="flex-1 items-center justify-center p-6"
        >
          <Typography
            variant="heading-20"
            color="text"
            accessibilityRole="header"
            className="text-center"
          >
            {t("punch.errors.locationUnavailable")}
          </Typography>
          <Typography
            variant="body-14"
            color="text-muted"
            className="mt-1.5 text-center"
          >
            {t("punch.errors.locationUnavailableDescription")}
          </Typography>
          <Button
            variant="secondary"
            size="md"
            onPress={locate}
            className="mt-6"
          >
            {t("common.actions.retry")}
          </Button>
        </View>
      )
    case "found":
      return (
        <Map
          style={{ flex: 1 }}
          mapStyle={MAP_STYLE[scheme]}
          logoPosition={{ top: 8, left: 8 }}
          attributionPosition={{ top: 8, right: 8 }}
        >
          <Camera
            initialViewState={{
              center: [
                center.coordinates.longitude,
                center.coordinates.latitude,
              ],
              zoom: 16,
            }}
            trackUserLocation="default"
          />
          <NativeUserLocation />
        </Map>
      )
  }
}

export function PunchScreen() {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const gate = useLocationGate()
  const { isOnline } = useNetworkStatus()
  const [punching, setPunching] = React.useState(false)

  const punch = async () => {
    setPunching(true)
    try {
      const coordinates = await getCurrentCoordinates()
      console.log("[punch]", coordinates)
    } catch (error) {
      console.warn("[punch]", error)
      toast.error(t("punch.errors.locationUnavailable"), {
        description: t("punch.errors.locationUnavailableDescription"),
      })
    } finally {
      setPunching(false)
    }
  }

  if (gate.status === null) {
    return (
      <View className="flex-1 items-center justify-center bg-bg">
        <ActivityIndicator />
      </View>
    )
  }

  if (gate.status !== "granted") {
    return (
      <View testID="punch-screen" className="flex-1 bg-bg">
        {!isOnline ? (
          <NetworkOfflineBanner style={{ paddingTop: insets.top }} />
        ) : null}
        <LocationRequiredView
          status={gate.status}
          loading={gate.sheet.loading}
          onAction={gate.act}
        />
        <LocationPermissionSheet {...gate.sheet} />
      </View>
    )
  }

  return (
    <View testID="punch-screen" className="flex-1 bg-bg">
      {!isOnline ? (
        <NetworkOfflineBanner style={{ paddingTop: insets.top }} />
      ) : null}
      <PunchMap />

      <View
        className="absolute inset-x-0 bottom-0 px-5 pt-4"
        style={{ paddingBottom: insets.bottom + 16 }}
      >
        <Button
          variant="primary"
          size="lg"
          loading={punching || gate.busy}
          disabled={!isOnline || punching || gate.busy}
          onPress={() => gate.ensure(punch)}
          className="w-full"
          testID="punch-button"
        >
          {t("common.actions.punch")}
        </Button>
      </View>

      <LocationPermissionSheet {...gate.sheet} />
    </View>
  )
}

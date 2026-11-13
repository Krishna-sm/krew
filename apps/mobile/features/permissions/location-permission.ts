import * as Location from "expo-location"
import { Linking, Platform } from "react-native"

import {
  type LocationAccess,
  type LocationPermissionStatus,
  toLocationPermissionStatus,
} from "./location-permission-status"

function toPermission(
  response: Location.LocationPermissionResponse
): LocationAccess["permission"] {
  if (response.granted) return "granted"
  return response.status === Location.PermissionStatus.UNDETERMINED
    ? "undetermined"
    : "denied"
}

async function readStatus(
  response: Location.LocationPermissionResponse
): Promise<LocationPermissionStatus> {
  return toLocationPermissionStatus({
    servicesEnabled: await Location.hasServicesEnabledAsync(),
    permission: toPermission(response),
    canAskAgain: response.canAskAgain,
  })
}

async function enableServices() {
  if (Platform.OS !== "android") {
    // iOS has no public API to open the system Location Services toggle; the app's
    // settings page is the closest: https://developer.apple.com/documentation/uikit/uiapplication/opensettingsurlstring
    await Linking.openSettings()
    return
  }
  try {
    await Location.enableNetworkProviderAsync()
  } catch {
    // Rejects when the user declines the system dialog; the next status read reports it.
  }
}

export const locationPermission = {
  getStatus: async () =>
    readStatus(await Location.getForegroundPermissionsAsync()),
  request: async () =>
    readStatus(await Location.requestForegroundPermissionsAsync()),
  enableServices,
  openSettings: () => Linking.openSettings(),
}

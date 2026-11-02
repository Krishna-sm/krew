import * as Location from "expo-location"

const LOCATION_TIMEOUT_MS = 15_000

export interface Coordinates {
  latitude: number
  longitude: number
}

export class LocationUnavailableError extends Error {
  constructor(cause: unknown) {
    super(
      `punch: could not read the current position: ${cause instanceof Error ? cause.message : String(cause)}`,
      { cause }
    )
    this.name = "LocationUnavailableError"
  }
}

export async function getCurrentCoordinates(): Promise<Coordinates> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(`timed out after ${LOCATION_TIMEOUT_MS}ms`)),
      LOCATION_TIMEOUT_MS
    )
  })
  try {
    const { coords } = await Promise.race([
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      }),
      timeout,
    ])
    return { latitude: coords.latitude, longitude: coords.longitude }
  } catch (error) {
    throw new LocationUnavailableError(error)
  } finally {
    clearTimeout(timer)
  }
}

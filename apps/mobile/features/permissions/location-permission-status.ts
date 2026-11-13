export type LocationPermissionStatus =
  | "granted"
  | "undetermined"
  | "denied"
  | "blocked"
  | "services-off"

export type MissingLocationStatus = Exclude<LocationPermissionStatus, "granted">

export interface LocationAccess {
  servicesEnabled: boolean
  permission: "granted" | "denied" | "undetermined"
  canAskAgain: boolean
}

export function toLocationPermissionStatus(
  access: LocationAccess
): LocationPermissionStatus {
  if (!access.servicesEnabled) return "services-off"
  switch (access.permission) {
    case "granted":
      return "granted"
    case "undetermined":
      return "undetermined"
    case "denied":
      return access.canAskAgain ? "denied" : "blocked"
  }
}

export type GrantedAction = () => void | Promise<void>

export type LocationGateState =
  | { sheet: "closed" }
  | { sheet: "open"; pending: GrantedAction }

export type LocationGateEvent =
  | { type: "missing"; onGranted: GrantedAction }
  | { type: "status"; status: LocationPermissionStatus }
  | { type: "dismiss" }

export interface LocationGateTransition {
  state: LocationGateState
  run: GrantedAction | null
}

export const CLOSED_GATE: LocationGateState = { sheet: "closed" }

export function nextLocationGate(
  state: LocationGateState,
  event: LocationGateEvent
): LocationGateTransition {
  switch (event.type) {
    case "missing":
      return { state: { sheet: "open", pending: event.onGranted }, run: null }
    case "status":
      if (state.sheet === "open" && event.status === "granted") {
        return { state: CLOSED_GATE, run: state.pending }
      }
      return { state, run: null }
    case "dismiss":
      return { state: CLOSED_GATE, run: null }
  }
}

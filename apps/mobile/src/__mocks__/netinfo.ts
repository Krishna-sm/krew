export interface MockNetInfoState {
  isConnected: boolean | null
  isInternetReachable: boolean | null
  type: string
  details: unknown
}

let mockState: MockNetInfoState = {
  isConnected: true,
  isInternetReachable: true,
  type: "wifi",
  details: null,
}

const listeners = new Set<(state: MockNetInfoState) => void>()

export function setMockNetInfo(state: Partial<MockNetInfoState>) {
  mockState = { ...mockState, ...state }
  listeners.forEach((l) => l(mockState))
}

const NetInfo = {
  addEventListener: (listener: (state: MockNetInfoState) => void) => {
    listeners.add(listener)
    listener(mockState)
    return () => {
      listeners.delete(listener)
    }
  },
  fetch: () => Promise.resolve(mockState),
  useNetInfo: () => mockState,
}

export default NetInfo

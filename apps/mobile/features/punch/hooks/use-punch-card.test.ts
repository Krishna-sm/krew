import { runHook } from "@/test/run-hook"
import { toast } from "@krew/ui-native/components/toast"
import { beforeEach, describe, expect, it, vi } from "vitest"
import {
  formatPunchDate,
  formatPunchTime,
  usePunchCard,
} from "./use-punch-card"

let mockIsOnline = true
let mockLocationBusy = false
const mockEnsure = vi.fn()
const mockGetCurrentCoordinates = vi.fn()

vi.mock("@/features/network", () => ({
  useNetworkStatus: () => ({
    isOnline: mockIsOnline,
    status: mockIsOnline ? "online" : "offline",
    retry: vi.fn(),
  }),
}))

vi.mock("@/features/permissions", () => ({
  useLocationGate: () => ({
    status: "granted",
    busy: mockLocationBusy,
    ensure: mockEnsure,
    act: vi.fn(),
    sheet: {
      open: false,
      status: "undetermined",
      loading: false,
      onAction: vi.fn(),
      onDismiss: vi.fn(),
    },
  }),
}))

vi.mock("../current-coordinates", () => ({
  getCurrentCoordinates: () => mockGetCurrentCoordinates(),
}))

vi.mock("@krew/ui-native/components/toast", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
  },
}))

vi.mock("@krew/locals/client", () => ({
  useT: () => ({
    t: (key: string) => key,
  }),
}))

describe("usePunchCard", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockIsOnline = true
    mockLocationBusy = false
    mockGetCurrentCoordinates.mockResolvedValue({
      latitude: 12.9716,
      longitude: 77.5946,
    })
    mockEnsure.mockImplementation(async (callback: () => Promise<void>) => {
      await callback()
    })
  })

  it("formats punch time and date correctly", () => {
    const testDate = new Date(2024, 1, 9, 9, 30) // 09 Feb 2024, 09:30 AM
    expect(formatPunchTime(testDate)).toBe("09:30 am")
    expect(formatPunchDate(testDate)).toBe("09-02-2024")

    const pmDate = new Date(2024, 1, 9, 15, 45) // 03:45 PM
    expect(formatPunchTime(pmDate)).toBe("03:45 pm")
  })

  it("initializes with default mockup state", () => {
    const { result } = runHook(() => usePunchCard())

    expect(result.status).toBe("punched_in")
    expect(result.punchInTime).toBe("09:30 am")
    expect(result.punchOutTime).toBe("--/--")
    expect(result.workedHoursDisplay).toBe("6 Hrs")
    expect(result.progress).toBe(0.75)
    expect(result.dateDisplay).toBe("09-02-2024")
    expect(result.isOnline).toBe(true)
    expect(result.isBusy).toBe(false)
  })

  it("blocks punch when offline and shows toast error", async () => {
    mockIsOnline = false
    const { result } = runHook(() => usePunchCard())

    await result.handlePunch()

    expect(mockEnsure).not.toHaveBeenCalled()
    expect(toast.error).toHaveBeenCalledWith("punch.errors.networkOffline", {
      description: "punch.errors.networkOfflineDescription",
    })
  })

  it("transitions from punched_in to punched_out", async () => {
    const { result } = runHook(() =>
      usePunchCard({ initialStatus: "punched_in" })
    )

    await result.handlePunch()

    expect(mockEnsure).toHaveBeenCalled()
    expect(mockGetCurrentCoordinates).toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalledWith("punch.success.punchedOut")
  })

  it("handles coordinate error gracefully", async () => {
    mockGetCurrentCoordinates.mockRejectedValueOnce(
      new Error("GPS signal lost")
    )

    const { result } = runHook(() =>
      usePunchCard({ initialStatus: "punched_in" })
    )

    await result.handlePunch()

    expect(toast.error).toHaveBeenCalledWith(
      "punch.errors.locationUnavailable",
      {
        description: "punch.errors.locationUnavailableDescription",
      }
    )
  })
})

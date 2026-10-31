import AsyncStorage from "@react-native-async-storage/async-storage"

export const ONBOARDING_COMPLETED_KEY = "krew.onboarding-completed"

export async function hasCompletedOnboarding(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(ONBOARDING_COMPLETED_KEY)
    return value === "true"
  } catch {
    return false
  }
}

export async function setCompletedOnboarding(
  completed: boolean = true
): Promise<void> {
  try {
    await AsyncStorage.setItem(
      ONBOARDING_COMPLETED_KEY,
      completed ? "true" : "false"
    )
  } catch {
    // Ignore storage errors on write
  }
}

export async function resetOnboarding(): Promise<void> {
  try {
    await AsyncStorage.removeItem(ONBOARDING_COMPLETED_KEY)
  } catch {
    // Ignore storage errors
  }
}

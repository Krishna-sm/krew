import { router } from "expo-router"
import { OnboardingScreen } from "../features/onboarding/components/onboarding-screen"

export default function Onboarding() {
  return <OnboardingScreen onContinue={() => router.push("/login")} />
}

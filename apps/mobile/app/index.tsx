import { router } from "expo-router"
import { SplashScreen } from "../features/splash/components/splash-screen"

export default function Index() {
  return <SplashScreen onFinish={() => router.replace("/onboarding")} />
}

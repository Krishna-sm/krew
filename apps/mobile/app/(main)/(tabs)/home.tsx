import { authGateway } from "@/features/auth/lib/auth-gateway"
import {
  LocationPermissionSheet,
  useLocationGate,
} from "@/features/permissions"
import { authClient } from "@/lib/auth-client"
import { BRAND } from "@/lib/brand"
import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Image } from "@krew/ui-native/components/image"
import { Typography } from "@krew/ui-native/components/typography"
import { router } from "expo-router"
import * as React from "react"
import { View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function MainHomeRoute() {
  const { t } = useT()
  const insets = useSafeAreaInsets()
  const { data: session } = authClient.useSession()
  const [signingOut, setSigningOut] = React.useState(false)
  const locationGate = useLocationGate()

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      await authGateway.signOut()
    } finally {
      setSigningOut(false)
      if (router.canDismiss()) {
        router.dismissAll()
      }
      router.replace("/login")
    }
  }

  return (
    <View
      testID="main-home-screen"
      className="flex-1 bg-bg px-5"
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: insets.bottom + 96,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2.5">
          <Image
            src={BRAND.splashIcon}
            alt={BRAND.name}
            width={32}
            height={32}
            fit="contain"
          />
          <View className="flex-row items-end">
            <Typography variant="heading-20" color="text">
              {BRAND.name.toLowerCase()}
            </Typography>
            <View className="mb-1.5 ml-0.5 h-1.5 w-1.5 rounded-full bg-brand" />
          </View>
        </View>

        <Button
          variant="secondary"
          size="sm"
          loading={signingOut}
          disabled={signingOut}
          onPress={handleSignOut}
          testID="sign-out-button"
        >
          <Button.Label>{t("auth.actions.signOut")}</Button.Label>
        </Button>
      </View>

      <View className="mt-12 gap-2">
        <Typography variant="display-28" color="text">
          {session?.user?.name
            ? `Welcome, ${session.user.name}`
            : t("auth.title")}
        </Typography>
        {session?.user?.phoneNumber ? (
          <Typography variant="body-14" color="text-muted">
            {session.user.phoneNumber}
          </Typography>
        ) : null}
      </View>

      <Button
        variant="primary"
        size="lg"
        loading={locationGate.busy}
        disabled={locationGate.busy}
        onPress={() => locationGate.ensure(() => router.push("/punch"))}
        className="mt-8 w-full"
        testID="punch-entry-button"
      >
        {t("punch.actions.punch")}
      </Button>

      <LocationPermissionSheet {...locationGate.sheet} />
    </View>
  )
}

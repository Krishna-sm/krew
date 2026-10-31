import { useT } from "@krew/locals/client"
import { Button } from "@krew/ui-native/components/button"
import { Typography } from "@krew/ui-native/components/typography"
import type { Meta, StoryObj } from "@storybook/react-native"
import * as React from "react"
import { View } from "react-native"
import { SplashScreen } from "../components/splash-screen"

const meta = {
  title: "Features/Splash",
  component: SplashScreen,
} satisfies Meta<typeof SplashScreen>

export default meta
type Story = StoryObj<typeof meta>

function SplashPreview() {
  const { t } = useT()
  const [run, setRun] = React.useState(0)
  const [finished, setFinished] = React.useState(false)

  if (finished) {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-bg p-6">
        <Typography variant="body-14" color="text-muted">
          {t("auth.splashFinished")}
        </Typography>
        <Button
          variant="secondary"
          onPress={() => {
            setFinished(false)
            setRun((n) => n + 1)
          }}
        >
          <Button.Label>{t("auth.actions.playAgain")}</Button.Label>
        </Button>
      </View>
    )
  }

  return <SplashScreen key={run} onFinish={() => setFinished(true)} />
}

export const Default: Story = {
  args: { onFinish: () => {} },
  render: () => <SplashPreview />,
}

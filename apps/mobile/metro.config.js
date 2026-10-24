const { getDefaultConfig } = require("expo/metro-config")
const { withNativeWind } = require("nativewind/metro")
const { withStorybook } = require("@storybook/react-native/metro/withStorybook")

const config = getDefaultConfig(__dirname)

module.exports = withNativeWind(
  withStorybook(config, {
    enabled: process.env.EXPO_PUBLIC_STORYBOOK === "true",
    configPath: "./.rnstorybook",
  }),
  { input: "./global.css" }
)

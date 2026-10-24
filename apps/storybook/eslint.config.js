import baseConfig from "@krew/eslint-config/base"
import storybook from "eslint-plugin-storybook"

export default [...baseConfig, ...storybook.configs["flat/recommended"]]

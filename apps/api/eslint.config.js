import baseConfig from "@krew/eslint-config/base"

export default [...baseConfig, { ignores: [".vercel/**"] }]

import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { parseArgs } from "node:util"

import { z } from "zod"

import { androidVersionCode } from "../android-version"
import { ENV_FILES, parseEnvFile } from "../deploy-env"
import { shell } from "../shell"

const { values } = parseArgs({
  options: {
    version: { type: "string" },
    // Ship the on-device Storybook (app.krew.ui) instead of the app (com.krew.app).
    storybook: { type: "boolean", default: false },
  },
})
const version = z
  .string()
  .regex(/^\d+\.\d+\.\d+$/, "pass --version like 1.2.0")
  .parse(values.version)

const root = await shell.capture(["git", "rev-parse", "--show-toplevel"])
const read = (name: string) =>
  readFile(join(root, name), "utf8").catch(() => "")
const env = new Map([
  ...parseEnvFile(await read(".env")),
  ...parseEnvFile(await read(ENV_FILES.production)),
])
// Firebase ties an Android app ID to one package name, so the Storybook build
// goes to its own app in the same Firebase project.
const appIdKey = values.storybook
  ? "FIREBASE_ANDROID_STORYBOOK_APP_ID"
  : "FIREBASE_ANDROID_APP_ID"
const required = ["RELEASE_API_URL", appIdKey]
const missing = required.filter((name) => !env.get(name))
if (missing.length) {
  console.error(
    `distribute:android: neither .env nor ${ENV_FILES.production} sets ${missing.join(", ")}. Run \`bun run env:pull -- --target production\`.`
  )
  process.exit(1)
}

const serviceAccount = env.get("FIREBASE_SERVICE_ACCOUNT")
const dir = await mkdtemp(join(tmpdir(), "krew-firebase-"))
const keyFile = join(dir, "service-account.json")
try {
  if (serviceAccount) await writeFile(keyFile, serviceAccount, { mode: 0o600 })
  await shell.run(["bash", "apps/mobile/scripts/distribute-android.sh"], {
    cwd: root,
    env: {
      RELEASE_API_URL: env.get("RELEASE_API_URL"),
      FIREBASE_ANDROID_APP_ID: env.get(appIdKey),
      FIREBASE_TESTER_GROUPS: env.get("FIREBASE_TESTER_GROUPS"),
      GOOGLE_APPLICATION_CREDENTIALS: serviceAccount ? keyFile : undefined,
      APP_FLAVOR: values.storybook ? "storybook" : "krew",
      APP_VERSION_NAME: version,
      APP_VERSION_CODE: String(androidVersionCode(new Date())),
    },
  })
} finally {
  await rm(dir, { recursive: true, force: true })
}

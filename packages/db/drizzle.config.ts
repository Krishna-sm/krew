import { createDbEnv } from "@krew/env/db"
import { defineConfig } from "drizzle-kit"

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/schema.ts",
  out: "./migrations",
  dbCredentials: {
    url: createDbEnv(process.env).DATABASE_URL,
  },
})

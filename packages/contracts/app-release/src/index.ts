import { z } from "zod"

export const appPlatformSchema = z.enum(["android"])

export type AppPlatform = z.infer<typeof appPlatformSchema>

export const latestReleaseQuerySchema = z.object({
  platform: appPlatformSchema,
})

export type LatestReleaseQuery = z.infer<typeof latestReleaseQuerySchema>

export const appReleaseSchema = z.strictObject({
  version: z.string().min(1),
  buildNumber: z.number().int().positive(),
  updateUrl: z.url(),
})

export type AppRelease = z.infer<typeof appReleaseSchema>

export const latestReleaseResponseSchema = z.strictObject({
  release: appReleaseSchema.nullable(),
})

export type LatestReleaseResponse = z.infer<typeof latestReleaseResponseSchema>

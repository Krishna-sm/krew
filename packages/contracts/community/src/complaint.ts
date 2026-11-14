import { z } from "zod"

export const COMMUNITY_POST_TYPES = [
  "complaint",
  "social",
  "announcement",
  "kudos",
] as const

export const communityPostTypeSchema = z.enum(COMMUNITY_POST_TYPES)
export type CommunityPostType = z.infer<typeof communityPostTypeSchema>

export const COMMUNITY_POST_TYPE = {
  COMPLAINT: "complaint",
  SOCIAL: "social",
  ANNOUNCEMENT: "announcement",
  KUDOS: "kudos",
} as const

export const COMMUNITY_POST_VISIBILITIES = ["public", "private"] as const
export const communityPostVisibilitySchema = z.enum(COMMUNITY_POST_VISIBILITIES)
export type CommunityPostVisibility = z.infer<
  typeof communityPostVisibilitySchema
>

export const COMMUNITY_POST_VISIBILITY = {
  PUBLIC: "public",
  PRIVATE: "private",
} as const

export const COMMUNITY_POST_STATUSES = [
  "open",
  "in_progress",
  "resolved",
  "closed",
] as const

export const communityPostStatusSchema = z.enum(COMMUNITY_POST_STATUSES)
export type CommunityPostStatus = z.infer<typeof communityPostStatusSchema>

export const COMMUNITY_POST_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  RESOLVED: "resolved",
  CLOSED: "closed",
} as const

export const COMMUNITY_REACTION_TYPES = [
  "like",
  "celebrate",
  "support",
  "happy",
  "sad",
] as const

export const communityReactionTypeSchema = z.enum(COMMUNITY_REACTION_TYPES)
export type CommunityReactionType = z.infer<typeof communityReactionTypeSchema>

export const COMMUNITY_REACTION_TYPE = {
  LIKE: "like",
  CELEBRATE: "celebrate",
  SUPPORT: "support",
  HAPPY: "happy",
  SAD: "sad",
} as const

export const createComplaintSchema = z.object({
  title: z.string().trim().min(2).max(200).optional(),
  content: z.string().trim().min(5).max(5000),
  visibility: communityPostVisibilitySchema.default(
    COMMUNITY_POST_VISIBILITY.PUBLIC
  ),
  isAnonymous: z.boolean().default(false),
  mediaUrls: z.array(z.string().url()).default([]),
})

export type CreateComplaintInput = z.input<typeof createComplaintSchema>
export type CreateComplaintOutput = z.output<typeof createComplaintSchema>

export const updateComplaintStatusSchema = z.object({
  status: communityPostStatusSchema,
  resolutionNote: z.string().trim().max(1000).optional(),
})

export type UpdateComplaintStatusInput = z.infer<
  typeof updateComplaintStatusSchema
>

export const createComplaintCommentSchema = z.object({
  content: z.string().trim().min(1).max(2000),
  isAnonymous: z.boolean().default(false),
  isInternal: z.boolean().default(false),
})

export type CreateComplaintCommentInput = z.infer<
  typeof createComplaintCommentSchema
>

export const listComplaintsQuerySchema = z.object({
  status: communityPostStatusSchema.optional(),
  visibility: communityPostVisibilitySchema.optional(),
  search: z.string().trim().optional(),
  isOwn: z.coerce.boolean().optional(),
  authorId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
})

export type ListComplaintsQuery = z.infer<typeof listComplaintsQuerySchema>

export const complaintIdParamSchema = z.object({
  id: z.string().uuid(),
})

export type ComplaintIdParam = z.infer<typeof complaintIdParamSchema>

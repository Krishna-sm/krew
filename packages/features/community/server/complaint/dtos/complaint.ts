import type {
  CommunityPostStatus,
  CommunityPostVisibility,
} from "@krew/contracts-community"

export interface ComplaintCommentRecordDTO {
  id: string
  postId: string
  authorId: string
  authorName?: string
  authorAvatarUrl?: string | null
  isAnonymous: boolean
  isInternal: boolean
  content: string
  createdAt: Date
  updatedAt: Date | null
}

export interface ComplaintRecordDTO {
  id: string
  authorId: string
  authorName?: string
  authorAvatarUrl?: string | null
  type: "complaint"
  visibility: CommunityPostVisibility
  isAnonymous: boolean
  title?: string | null
  content: string
  mediaUrls: string[]
  status: CommunityPostStatus
  resolvedById?: string | null
  resolvedByName?: string | null
  resolvedAt?: Date | null
  resolutionNote?: string | null
  upvotesCount: number
  commentsCount: number
  comments?: ComplaintCommentRecordDTO[]
  createdAt: Date
  updatedAt: Date | null
}

export interface CreateComplaintDTO {
  authorId: string
  title?: string
  content: string
  visibility?: CommunityPostVisibility
  isAnonymous?: boolean
  mediaUrls?: string[]
}

export interface UpdateComplaintStatusDTO {
  complaintId: string
  status: CommunityPostStatus
  actorId: string
  resolutionNote?: string
}

export interface CreateComplaintCommentDTO {
  complaintId: string
  authorId: string
  content: string
  isAnonymous?: boolean
  isInternal?: boolean
  actorCanManage: boolean
}

export interface ListComplaintsOptions {
  currentUserId: string
  canManagePrivate: boolean
  status?: CommunityPostStatus
  visibility?: CommunityPostVisibility
  search?: string
  isOwn?: boolean
  authorId?: string
  limit?: number
  offset?: number
}

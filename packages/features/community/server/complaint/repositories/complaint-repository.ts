import type {
  CommunityPostStatus,
  CommunityPostVisibility,
} from "@krew/contracts-community"
import type { communityComment, communityPost } from "@krew/db"

import type { ListComplaintsOptions } from "../dtos/complaint"

export type CommunityPostRow = typeof communityPost.$inferSelect
export type CommunityCommentRow = typeof communityComment.$inferSelect

export interface ComplaintWithAuthorRow extends CommunityPostRow {
  authorName: string
  authorAvatarUrl: string | null
  resolvedByName?: string | null
}

export interface ComplaintCommentWithAuthorRow extends CommunityCommentRow {
  authorName: string
  authorAvatarUrl: string | null
}

export interface IComplaintRepository {
  create(data: {
    authorId: string
    title?: string | null
    content: string
    visibility: CommunityPostVisibility
    isAnonymous: boolean
    mediaUrls: string[]
  }): Promise<ComplaintWithAuthorRow>

  findById(id: string): Promise<ComplaintWithAuthorRow | null>

  list(options: ListComplaintsOptions): Promise<ComplaintWithAuthorRow[]>

  updateStatus(data: {
    id: string
    status: CommunityPostStatus
    resolvedById?: string | null
    resolvedAt?: Date | null
    resolutionNote?: string | null
  }): Promise<ComplaintWithAuthorRow>

  createComment(data: {
    postId: string
    authorId: string
    content: string
    isAnonymous: boolean
    isInternal: boolean
  }): Promise<ComplaintCommentWithAuthorRow>

  listComments(
    postId: string,
    includeInternal: boolean
  ): Promise<ComplaintCommentWithAuthorRow[]>
}

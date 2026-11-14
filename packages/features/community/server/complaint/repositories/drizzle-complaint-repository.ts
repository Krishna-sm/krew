import {
  COMMUNITY_POST_STATUS,
  COMMUNITY_POST_TYPE,
  COMMUNITY_POST_VISIBILITY,
  type CommunityPostStatus,
  type CommunityPostVisibility,
} from "@krew/contracts-community"
import type { Database } from "@krew/db"
import { communityComment, communityPost, user } from "@krew/db/schema"
import { NotFoundError } from "@krew/infra/errors"
import { and, desc, eq, ilike, isNull, or, sql } from "drizzle-orm"
import { alias } from "drizzle-orm/pg-core"

import type { ListComplaintsOptions } from "../dtos/complaint"
import type {
  ComplaintCommentWithAuthorRow,
  ComplaintWithAuthorRow,
  IComplaintRepository,
} from "./complaint-repository"

const resolverUser = alias(user, "resolver_user")

export class DrizzleComplaintRepository implements IComplaintRepository {
  constructor(private readonly db: Database) {}

  async create(data: {
    authorId: string
    title?: string | null
    content: string
    visibility: CommunityPostVisibility
    isAnonymous: boolean
    mediaUrls: string[]
  }): Promise<ComplaintWithAuthorRow> {
    const [inserted] = await this.db
      .insert(communityPost)
      .values({
        authorId: data.authorId,
        type: COMMUNITY_POST_TYPE.COMPLAINT,
        visibility: data.visibility,
        isAnonymous: data.isAnonymous,
        title: data.title ?? null,
        content: data.content,
        mediaUrls: data.mediaUrls,
        status: COMMUNITY_POST_STATUS.OPEN,
      })
      .returning()

    if (!inserted) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        "Failed to insert complaint"
      )
    }

    const created = await this.findById(inserted.id)
    if (!created) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        "Failed to retrieve created complaint"
      )
    }

    return created
  }

  async findById(id: string): Promise<ComplaintWithAuthorRow | null> {
    const [row] = await this.db
      .select({
        post: communityPost,
        authorName: user.name,
        authorAvatarUrl: user.image,
        resolvedByName: resolverUser.name,
      })
      .from(communityPost)
      .innerJoin(user, eq(communityPost.authorId, user.id))
      .leftJoin(resolverUser, eq(communityPost.resolvedById, resolverUser.id))
      .where(and(eq(communityPost.id, id), isNull(communityPost.archivedAt)))
      .limit(1)

    if (!row) {
      return null
    }

    return {
      ...row.post,
      authorName: row.authorName,
      authorAvatarUrl: row.authorAvatarUrl,
      resolvedByName: row.resolvedByName ?? null,
    }
  }

  async list(
    options: ListComplaintsOptions
  ): Promise<ComplaintWithAuthorRow[]> {
    const conditions = [
      eq(communityPost.type, COMMUNITY_POST_TYPE.COMPLAINT),
      isNull(communityPost.archivedAt),
    ]

    if (!options.canManagePrivate) {
      conditions.push(
        or(
          eq(communityPost.visibility, COMMUNITY_POST_VISIBILITY.PUBLIC),
          eq(communityPost.authorId, options.currentUserId)
        )!
      )
    }

    if (options.visibility) {
      conditions.push(eq(communityPost.visibility, options.visibility))
    }

    if (options.status) {
      conditions.push(eq(communityPost.status, options.status))
    }

    if (options.isOwn) {
      conditions.push(eq(communityPost.authorId, options.currentUserId))
    } else if (options.authorId) {
      conditions.push(eq(communityPost.authorId, options.authorId))
    }

    if (options.search) {
      const searchPattern = `%${options.search.trim()}%`
      conditions.push(
        or(
          ilike(communityPost.title, searchPattern),
          ilike(communityPost.content, searchPattern)
        )!
      )
    }

    const rows = await this.db
      .select({
        post: communityPost,
        authorName: user.name,
        authorAvatarUrl: user.image,
        resolvedByName: resolverUser.name,
      })
      .from(communityPost)
      .innerJoin(user, eq(communityPost.authorId, user.id))
      .leftJoin(resolverUser, eq(communityPost.resolvedById, resolverUser.id))
      .where(and(...conditions))
      .orderBy(desc(communityPost.createdAt))
      .limit(options.limit ?? 50)
      .offset(options.offset ?? 0)

    return rows.map((r) => ({
      ...r.post,
      authorName: r.authorName,
      authorAvatarUrl: r.authorAvatarUrl,
      resolvedByName: r.resolvedByName ?? null,
    }))
  }

  async updateStatus(data: {
    id: string
    status: CommunityPostStatus
    resolvedById?: string | null
    resolvedAt?: Date | null
    resolutionNote?: string | null
  }): Promise<ComplaintWithAuthorRow> {
    const [updated] = await this.db
      .update(communityPost)
      .set({
        status: data.status,
        resolvedById: data.resolvedById ?? null,
        resolvedAt: data.resolvedAt ?? null,
        resolutionNote: data.resolutionNote ?? null,
      })
      .where(eq(communityPost.id, data.id))
      .returning()

    if (!updated) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        `Complaint ${data.id} not found`
      )
    }

    const result = await this.findById(data.id)
    if (!result) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        `Complaint ${data.id} not found`
      )
    }

    return result
  }

  async createComment(data: {
    postId: string
    authorId: string
    content: string
    isAnonymous: boolean
    isInternal: boolean
  }): Promise<ComplaintCommentWithAuthorRow> {
    const [inserted] = await this.db
      .insert(communityComment)
      .values({
        postId: data.postId,
        authorId: data.authorId,
        content: data.content,
        isAnonymous: data.isAnonymous,
        isInternal: data.isInternal,
      })
      .returning()

    if (!inserted) {
      throw new NotFoundError("COMMENT_NOT_FOUND", "Failed to insert comment")
    }

    await this.db
      .update(communityPost)
      .set({
        commentsCount: sql`${communityPost.commentsCount} + 1`,
      })
      .where(eq(communityPost.id, data.postId))

    const [row] = await this.db
      .select({
        comment: communityComment,
        authorName: user.name,
        authorAvatarUrl: user.image,
      })
      .from(communityComment)
      .innerJoin(user, eq(communityComment.authorId, user.id))
      .where(eq(communityComment.id, inserted.id))
      .limit(1)

    if (!row) {
      throw new NotFoundError("COMMENT_NOT_FOUND", "Failed to retrieve comment")
    }

    return {
      ...row.comment,
      authorName: row.authorName,
      authorAvatarUrl: row.authorAvatarUrl,
    }
  }

  async listComments(
    postId: string,
    includeInternal: boolean
  ): Promise<ComplaintCommentWithAuthorRow[]> {
    const conditions = [
      eq(communityComment.postId, postId),
      isNull(communityComment.archivedAt),
    ]

    if (!includeInternal) {
      conditions.push(eq(communityComment.isInternal, false))
    }

    const rows = await this.db
      .select({
        comment: communityComment,
        authorName: user.name,
        authorAvatarUrl: user.image,
      })
      .from(communityComment)
      .innerJoin(user, eq(communityComment.authorId, user.id))
      .where(and(...conditions))
      .orderBy(communityComment.createdAt)

    return rows.map((r) => ({
      ...r.comment,
      authorName: r.authorName,
      authorAvatarUrl: r.authorAvatarUrl,
    }))
  }
}

import {
  COMMUNITY_POST_STATUS,
  COMMUNITY_POST_VISIBILITY,
  type CommunityPostStatus,
} from "@krew/contracts-community"
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
} from "@krew/infra/errors"

import type {
  ComplaintCommentRecordDTO,
  ComplaintRecordDTO,
  CreateComplaintCommentDTO,
  CreateComplaintDTO,
  ListComplaintsOptions,
  UpdateComplaintStatusDTO,
} from "../dtos/complaint"
import type {
  ComplaintCommentWithAuthorRow,
  ComplaintWithAuthorRow,
  IComplaintRepository,
} from "../repositories/complaint-repository"

const ALLOWED_STATUS_TRANSITIONS: Record<
  CommunityPostStatus,
  readonly CommunityPostStatus[]
> = {
  [COMMUNITY_POST_STATUS.OPEN]: [
    COMMUNITY_POST_STATUS.IN_PROGRESS,
    COMMUNITY_POST_STATUS.RESOLVED,
    COMMUNITY_POST_STATUS.CLOSED,
  ],
  [COMMUNITY_POST_STATUS.IN_PROGRESS]: [
    COMMUNITY_POST_STATUS.RESOLVED,
    COMMUNITY_POST_STATUS.CLOSED,
  ],
  [COMMUNITY_POST_STATUS.RESOLVED]: [
    COMMUNITY_POST_STATUS.CLOSED,
    COMMUNITY_POST_STATUS.IN_PROGRESS,
  ],
  [COMMUNITY_POST_STATUS.CLOSED]: [COMMUNITY_POST_STATUS.IN_PROGRESS],
}

export class ComplaintService {
  constructor(private readonly repository: IComplaintRepository) {}

  async createComplaint(
    input: CreateComplaintDTO
  ): Promise<ComplaintRecordDTO> {
    const row = await this.repository.create({
      authorId: input.authorId,
      title: input.title ?? null,
      content: input.content,
      visibility: input.visibility ?? COMMUNITY_POST_VISIBILITY.PUBLIC,
      isAnonymous: input.isAnonymous ?? false,
      mediaUrls: input.mediaUrls ?? [],
    })

    return this.mapToRecordDTO(row)
  }

  async getComplaint(
    id: string,
    currentUserId: string,
    canManagePrivate: boolean
  ): Promise<ComplaintRecordDTO> {
    const row = await this.repository.findById(id)
    if (!row) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        `Complaint ${id} was not found`
      )
    }

    if (
      row.visibility === COMMUNITY_POST_VISIBILITY.PRIVATE &&
      row.authorId !== currentUserId &&
      !canManagePrivate
    ) {
      throw new AuthorizationError(
        "FORBIDDEN",
        "You do not have permission to view this complaint"
      )
    }

    const commentRows = await this.repository.listComments(id, canManagePrivate)
    const comments = commentRows.map((c) => this.mapCommentToRecordDTO(c))

    const dto = this.mapToRecordDTO(row)
    dto.comments = comments
    return dto
  }

  async listComplaints(
    options: ListComplaintsOptions
  ): Promise<ComplaintRecordDTO[]> {
    const rows = await this.repository.list(options)
    return rows.map((r) => this.mapToRecordDTO(r))
  }

  async updateStatus(
    input: UpdateComplaintStatusDTO,
    canManageStatus: boolean
  ): Promise<ComplaintRecordDTO> {
    const existing = await this.repository.findById(input.complaintId)
    if (!existing) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        `Complaint ${input.complaintId} was not found`
      )
    }

    const isAuthor = existing.authorId === input.actorId
    const isClosingOwn =
      isAuthor && input.status === COMMUNITY_POST_STATUS.CLOSED

    if (!canManageStatus && !isClosingOwn) {
      throw new AuthorizationError(
        "FORBIDDEN",
        "You do not have permission to update the status of this complaint"
      )
    }

    this.validateStatusTransition(
      (existing.status as CommunityPostStatus) ?? COMMUNITY_POST_STATUS.OPEN,
      input.status
    )

    const isResolving = input.status === COMMUNITY_POST_STATUS.RESOLVED
    const row = await this.repository.updateStatus({
      id: input.complaintId,
      status: input.status,
      resolvedById: isResolving ? input.actorId : undefined,
      resolvedAt: isResolving ? new Date() : undefined,
      resolutionNote: input.resolutionNote ?? null,
    })

    return this.mapToRecordDTO(row)
  }

  async addComment(
    input: CreateComplaintCommentDTO
  ): Promise<ComplaintCommentRecordDTO> {
    const complaint = await this.repository.findById(input.complaintId)
    if (!complaint) {
      throw new NotFoundError(
        "COMPLAINT_NOT_FOUND",
        `Complaint ${input.complaintId} was not found`
      )
    }

    const isAuthor = complaint.authorId === input.authorId

    if (
      complaint.visibility === COMMUNITY_POST_VISIBILITY.PRIVATE &&
      !isAuthor &&
      !input.actorCanManage
    ) {
      throw new AuthorizationError(
        "FORBIDDEN",
        "You do not have permission to comment on this complaint"
      )
    }

    if (input.isInternal && !input.actorCanManage) {
      throw new AuthorizationError(
        "FORBIDDEN",
        "Only managers can post internal notes"
      )
    }

    const commentRow = await this.repository.createComment({
      postId: input.complaintId,
      authorId: input.authorId,
      content: input.content,
      isAnonymous: input.isAnonymous ?? false,
      isInternal: input.isInternal ?? false,
    })

    return this.mapCommentToRecordDTO(commentRow)
  }

  private validateStatusTransition(
    current: CommunityPostStatus,
    target: CommunityPostStatus
  ) {
    if (current === target) return

    const validNextStatuses = ALLOWED_STATUS_TRANSITIONS[current] ?? []
    if (!validNextStatuses.includes(target)) {
      throw new ConflictError(
        "INVALID_STATUS_TRANSITION",
        `Cannot transition complaint from ${current} to ${target}`
      )
    }
  }

  private mapToRecordDTO(row: ComplaintWithAuthorRow): ComplaintRecordDTO {
    return {
      id: row.id,
      authorId: row.authorId,
      authorName: row.authorName,
      authorAvatarUrl: row.authorAvatarUrl,
      type: "complaint",
      visibility: row.visibility,
      isAnonymous: row.isAnonymous,
      title: row.title,
      content: row.content,
      mediaUrls: row.mediaUrls ?? [],
      status: row.status ?? COMMUNITY_POST_STATUS.OPEN,
      resolvedById: row.resolvedById,
      resolvedByName: row.resolvedByName,
      resolvedAt: row.resolvedAt,
      resolutionNote: row.resolutionNote,
      upvotesCount: row.upvotesCount,
      commentsCount: row.commentsCount,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }
  }

  private mapCommentToRecordDTO(
    row: ComplaintCommentWithAuthorRow
  ): ComplaintCommentRecordDTO {
    return {
      id: row.id,
      postId: row.postId,
      authorId: row.authorId,
      authorName: row.authorName,
      authorAvatarUrl: row.authorAvatarUrl,
      isAnonymous: row.isAnonymous,
      isInternal: row.isInternal,
      content: row.content,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }
  }
}

import {
  COMMUNITY_POST_STATUS,
  COMMUNITY_POST_VISIBILITY,
  type CommunityPostStatus,
  type CommunityPostVisibility,
} from "@krew/contracts-community"
import {
  AuthorizationError,
  ConflictError,
  NotFoundError,
} from "@krew/infra/errors"
import { beforeEach, describe, expect, it } from "vitest"

import type {
  ComplaintCommentWithAuthorRow,
  ComplaintWithAuthorRow,
  IComplaintRepository,
} from "../repositories/complaint-repository"
import { ComplaintService } from "./complaint-service"

class MockComplaintRepository implements IComplaintRepository {
  posts: ComplaintWithAuthorRow[] = []
  comments: ComplaintCommentWithAuthorRow[] = []

  async create(data: {
    authorId: string
    title?: string | null
    content: string
    visibility: CommunityPostVisibility
    isAnonymous: boolean
    mediaUrls: string[]
  }): Promise<ComplaintWithAuthorRow> {
    const row: ComplaintWithAuthorRow = {
      id: "comp-" + (this.posts.length + 1),
      authorId: data.authorId,
      authorName: "John Doe",
      authorAvatarUrl: "https://example.com/avatar.jpg",
      type: "complaint",
      visibility: data.visibility,
      isAnonymous: data.isAnonymous,
      title: data.title ?? null,
      content: data.content,
      mediaUrls: data.mediaUrls,
      status: COMMUNITY_POST_STATUS.OPEN,
      resolvedById: null,
      resolvedByName: null,
      resolvedAt: null,
      resolutionNote: null,
      upvotesCount: 0,
      commentsCount: 0,
      createdAt: new Date(),
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }
    this.posts.push(row)
    return row
  }

  async findById(id: string): Promise<ComplaintWithAuthorRow | null> {
    return this.posts.find((p) => p.id === id) ?? null
  }

  async list(options: {
    currentUserId: string
    canManagePrivate: boolean
    visibility?: CommunityPostVisibility
  }): Promise<ComplaintWithAuthorRow[]> {
    return this.posts.filter((p) => {
      if (
        !options.canManagePrivate &&
        p.visibility === COMMUNITY_POST_VISIBILITY.PRIVATE
      ) {
        return p.authorId === options.currentUserId
      }
      if (options.visibility) {
        return p.visibility === options.visibility
      }
      return true
    })
  }

  async updateStatus(data: {
    id: string
    status: CommunityPostStatus
    resolvedById?: string | null
    resolvedAt?: Date | null
    resolutionNote?: string | null
  }): Promise<ComplaintWithAuthorRow> {
    const post = this.posts.find((p) => p.id === data.id)
    if (!post) {
      throw new NotFoundError("COMPLAINT_NOT_FOUND", "Not found")
    }
    post.status = data.status
    post.resolvedById = data.resolvedById ?? null
    post.resolvedAt = data.resolvedAt ?? null
    post.resolutionNote = data.resolutionNote ?? null
    return post
  }

  async createComment(data: {
    postId: string
    authorId: string
    content: string
    isAnonymous: boolean
    isInternal: boolean
  }): Promise<ComplaintCommentWithAuthorRow> {
    const comment: ComplaintCommentWithAuthorRow = {
      id: "comm-" + (this.comments.length + 1),
      postId: data.postId,
      authorId: data.authorId,
      authorName: "Jane Smith",
      authorAvatarUrl: null,
      content: data.content,
      isAnonymous: data.isAnonymous,
      isInternal: data.isInternal,
      createdAt: new Date(),
      updatedAt: null,
      archivedAt: null,
      remark: null,
    }
    this.comments.push(comment)
    return comment
  }

  async listComments(
    postId: string,
    includeInternal: boolean
  ): Promise<ComplaintCommentWithAuthorRow[]> {
    return this.comments.filter((c) => {
      if (c.postId !== postId) return false
      if (!includeInternal && c.isInternal) return false
      return true
    })
  }
}

describe("ComplaintService", () => {
  let repository: MockComplaintRepository
  let service: ComplaintService

  beforeEach(() => {
    repository = new MockComplaintRepository()
    service = new ComplaintService(repository)
  })

  it("creates a complaint and returns formatted DTO with authorId", async () => {
    const complaint = await service.createComplaint({
      authorId: "user-1",
      title: "Broken AC",
      content: "The AC is leaking in the meeting room.",
      visibility: COMMUNITY_POST_VISIBILITY.PUBLIC,
      isAnonymous: false,
    })

    expect(complaint.id).toBe("comp-1")
    expect(complaint.authorId).toBe("user-1")
    expect(complaint.status).toBe(COMMUNITY_POST_STATUS.OPEN)
    expect(complaint.isAnonymous).toBe(false)
  })

  it("sets isAnonymous flag on the document", async () => {
    const complaint = await service.createComplaint({
      authorId: "user-1",
      title: "Salary Delay",
      content: "My salary for this month is delayed.",
      visibility: COMMUNITY_POST_VISIBILITY.PRIVATE,
      isAnonymous: true,
    })

    const found = await service.getComplaint(complaint.id, "user-1", false)
    expect(found.isAnonymous).toBe(true)
    expect(found.authorId).toBe("user-1")
  })

  it("blocks non-managers from viewing other users' private complaints", async () => {
    const complaint = await service.createComplaint({
      authorId: "user-1",
      content: "Confidential dispute with lead.",
      visibility: COMMUNITY_POST_VISIBILITY.PRIVATE,
    })

    await expect(
      service.getComplaint(complaint.id, "other-user", false)
    ).rejects.toThrow(AuthorizationError)

    const result = await service.getComplaint(complaint.id, "hr-admin", true)
    expect(result.id).toBe(complaint.id)
  })

  it("enforces status transition state machine", async () => {
    const complaint = await service.createComplaint({
      authorId: "user-1",
      content: "Office chair broken.",
    })

    const inProgress = await service.updateStatus(
      {
        complaintId: complaint.id,
        status: COMMUNITY_POST_STATUS.IN_PROGRESS,
        actorId: "hr-1",
      },
      true
    )
    expect(inProgress.status).toBe(COMMUNITY_POST_STATUS.IN_PROGRESS)

    const resolved = await service.updateStatus(
      {
        complaintId: complaint.id,
        status: COMMUNITY_POST_STATUS.RESOLVED,
        actorId: "hr-1",
        resolutionNote: "Replaced with ergonomic chair",
      },
      true
    )
    expect(resolved.status).toBe(COMMUNITY_POST_STATUS.RESOLVED)
    expect(resolved.resolutionNote).toBe("Replaced with ergonomic chair")

    const closed = await service.updateStatus(
      {
        complaintId: complaint.id,
        status: COMMUNITY_POST_STATUS.CLOSED,
        actorId: "user-1",
      },
      false
    )
    expect(closed.status).toBe(COMMUNITY_POST_STATUS.CLOSED)

    await expect(
      service.updateStatus(
        {
          complaintId: complaint.id,
          status: COMMUNITY_POST_STATUS.RESOLVED,
          actorId: "hr-1",
        },
        true
      )
    ).rejects.toThrow(ConflictError)
  })

  it("handles threaded comments and blocks unauthorized internal notes", async () => {
    const complaint = await service.createComplaint({
      authorId: "user-1",
      content: "Harassment complaint.",
      visibility: COMMUNITY_POST_VISIBILITY.PRIVATE,
    })

    const comment = await service.addComment({
      complaintId: complaint.id,
      authorId: "user-1",
      content: "Here is additional context.",
      actorCanManage: false,
    })
    expect(comment.content).toBe("Here is additional context.")
    expect(comment.authorId).toBe("user-1")

    await expect(
      service.addComment({
        complaintId: complaint.id,
        authorId: "user-1",
        content: "Secret internal investigation note",
        isInternal: true,
        actorCanManage: false,
      })
    ).rejects.toThrow(AuthorizationError)

    const internalNote = await service.addComment({
      complaintId: complaint.id,
      authorId: "hr-1",
      content: "Investigation started with team lead.",
      isInternal: true,
      actorCanManage: true,
    })
    expect(internalNote.isInternal).toBe(true)
  })
})

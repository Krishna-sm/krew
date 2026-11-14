import {
  type AnyPgColumn,
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

import { commonColumns } from "../utils/common"
import { user } from "./user"

export const communityPostTypeEnum = pgEnum("community_post_type", [
  "complaint",
  "social",
  "announcement",
  "kudos",
])

export const communityPostVisibilityEnum = pgEnum("community_post_visibility", [
  "public",
  "private",
])

export const communityPostStatusEnum = pgEnum("community_post_status", [
  "open",
  "in_progress",
  "resolved",
  "closed",
])

export const communityReactionTypeEnum = pgEnum("community_reaction_type", [
  "like",
  "celebrate",
  "support",
  "happy",
  "sad",
])

export const communityPost = pgTable("community_post", {
  id: uuid().primaryKey().defaultRandom(),
  authorId: uuid("author_id")
    .references((): AnyPgColumn => user.id, { onDelete: "cascade" })
    .notNull(),
  type: communityPostTypeEnum("type").notNull().default("complaint"),
  visibility: communityPostVisibilityEnum("visibility")
    .notNull()
    .default("public"),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  title: varchar({ length: 200 }),
  content: text().notNull(),
  mediaUrls: jsonb("media_urls").$type<string[]>().default([]),
  status: communityPostStatusEnum("status"),
  resolvedById: uuid("resolved_by_id").references((): AnyPgColumn => user.id, {
    onDelete: "set null",
  }),
  resolvedAt: timestamp({ withTimezone: true }),
  resolutionNote: text("resolution_note"),
  upvotesCount: integer("upvotes_count").notNull().default(0),
  commentsCount: integer("comments_count").notNull().default(0),
  ...commonColumns(),
})

export const communityComment = pgTable("community_comment", {
  id: uuid().primaryKey().defaultRandom(),
  postId: uuid("post_id")
    .references(() => communityPost.id, { onDelete: "cascade" })
    .notNull(),
  authorId: uuid("author_id")
    .references((): AnyPgColumn => user.id, { onDelete: "cascade" })
    .notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  isInternal: boolean("is_internal").notNull().default(false),
  content: text().notNull(),
  ...commonColumns(),
})

export const communityReaction = pgTable(
  "community_reaction",
  {
    id: uuid().primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .references(() => communityPost.id, { onDelete: "cascade" })
      .notNull(),
    userId: uuid("user_id")
      .references((): AnyPgColumn => user.id, { onDelete: "cascade" })
      .notNull(),
    type: communityReactionTypeEnum("type").notNull().default("like"),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("community_reaction_post_user_idx").on(
      table.postId,
      table.userId
    ),
  ]
)

import { sql } from 'drizzle-orm';
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

import type { ProjectEditorData } from '@/utils/project-editor';
import type { DevUpdateTopic } from '@/utils/stats';
import type { TempChatMessageAttachment } from '@/utils/temp-chat';

export const shortUrls = pgTable(
  'short_urls',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 12 }).notNull(),
    content: text('destination_url').notNull(),
    ownerToken: varchar('owner_token', { length: 64 }).notNull().default(''),
    visitCount: integer('visit_count').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('short_urls_code_unique').on(table.code),
    index('short_urls_owner_created_at_idx').on(
      table.ownerToken,
      table.createdAt,
    ),
    index('short_urls_created_at_idx').on(table.createdAt),
  ],
);

export const devUpdates = pgTable(
  'dev_updates',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: varchar('title', { length: 160 }),
    content: text('content').notNull(),
    topic: varchar('topic', { length: 32 }).$type<DevUpdateTopic>().notNull(),
    imageUrls: text('image_urls')
      .array()
      .notNull()
      .default(sql`ARRAY[]::text[]`),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('dev_updates_topic_created_at_idx').on(table.topic, table.createdAt),
    index('dev_updates_created_at_idx').on(table.createdAt),
  ],
);

export const projectContents = pgTable('project_contents', {
  projectSlug: varchar('project_slug', { length: 64 }).primaryKey(),
  metadata: jsonb('metadata').$type<ProjectEditorData>(),
  imageUrls: text('image_urls')
    .array()
    .notNull()
    .default(sql`ARRAY[]::text[]`),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const pendingMediaUploads = pgTable(
  'pending_media_uploads',
  {
    publicId: varchar('public_id', { length: 255 }).primaryKey(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('pending_media_uploads_created_at_idx').on(table.createdAt),
  ],
);

export const rateLimitWindows = pgTable(
  'rate_limit_windows',
  {
    key: varchar('key', { length: 191 }).primaryKey(),
    count: integer('count').notNull().default(0),
    resetAt: timestamp('reset_at', { withTimezone: true }).notNull(),
  },
  (table) => [index('rate_limit_windows_reset_at_idx').on(table.resetAt)],
);

export const tempChats = pgTable(
  'temp_chats',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    code: varchar('code', { length: 12 }).notNull(),
    title: varchar('title', { length: 80 }).notNull(),
    passwordHash: text('password_hash'),
    ttlHours: integer('ttl_hours').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    ownerToken: varchar('owner_token', { length: 64 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('temp_chats_code_unique').on(table.code),
    index('temp_chats_expires_at_idx').on(table.expiresAt),
  ],
);

// No foreign keys: storage cleanup must survive message and room deletion.
export const tempChatUploads = pgTable(
  'temp_chat_uploads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    chatId: uuid('chat_id').notNull(),
    memberId: varchar('member_id', { length: 32 }).notNull(),
    provider: varchar('provider', { length: 16 })
      .$type<'cloudinary' | 'r2'>()
      .notNull(),
    path: varchar('path', { length: 255 }).notNull(),
    name: varchar('name', { length: 200 }).notNull(),
    type: varchar('type', { length: 128 }).notNull(),
    size: integer('size').notNull(),
    messageId: uuid('message_id'),
    status: varchar('status', { length: 16 })
      .$type<'pending' | 'attached' | 'deleting'>()
      .notNull()
      .default('pending'),
    cleanupAfter: timestamp('cleanup_after', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex('temp_chat_uploads_provider_path_unique').on(
      table.provider,
      table.path,
    ),
    index('temp_chat_uploads_cleanup_idx').on(
      table.status,
      table.cleanupAfter,
      table.id,
    ),
    index('temp_chat_uploads_chat_idx').on(table.chatId),
  ],
);

export const tempChatMessages = pgTable(
  'temp_chat_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    chatId: uuid('chat_id')
      .notNull()
      .references(() => tempChats.id, { onDelete: 'cascade' }),
    memberId: varchar('member_id', { length: 32 }).notNull(),
    authorName: varchar('author_name', { length: 40 }).notNull(),
    content: text('content'),
    attachments: jsonb('attachments')
      .$type<TempChatMessageAttachment[]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    editedAt: timestamp('edited_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index('temp_chat_messages_chat_created_at_idx').on(
      table.chatId,
      table.createdAt,
    ),
  ],
);

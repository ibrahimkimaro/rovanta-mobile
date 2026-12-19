import { z } from 'zod';

export const ConversationSummarySchema = z.object({
  topic: z.string(),
  peer_id: z.string(),
  peer_name: z.string(),
  peer_username: z.string().default(''),
  peer_avatar: z.string().nullable().optional(),
  peer_role: z.string().optional(),
  kind: z.enum(['direct', 'group']).optional(),
  last_message: z.string().nullable().optional(),
  last_at: z.string().nullable().optional(),
});
export type ConversationSummary = z.infer<typeof ConversationSummarySchema>;

export const ConversationsResponseSchema = z.object({
  conversations: z.array(ConversationSummarySchema).default([]),
  suggested_hosts: z.array(ConversationSummarySchema).default([]),
});
export type ConversationsResponse = z.infer<typeof ConversationsResponseSchema>;

export const ReplyPreviewSchema = z.object({
  id: z.string(),
  text: z.string(),
  author_name: z.string(),
  author_id: z.string().optional(),
});
export type ReplyPreview = z.infer<typeof ReplyPreviewSchema>;

export const ChatAttachmentSchema = z.object({
  name: z.string().optional(),
  url: z.string().optional(),
  filename: z.string().default('attachment'),
  content_type: z.string().optional(),
  mime: z.string().optional(),
  size: z.number().optional(),
  kind: z.enum(['image', 'video', 'audio', 'file']).optional(),
});
export type ChatAttachment = z.infer<typeof ChatAttachmentSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  seq: z.number().optional(),
  topic: z.string().optional(),
  author_id: z.string(),
  author_name: z.string().default('Member'),
  author_username: z.string().default(''),
  text: z.string().default(''),
  inserted_at: z.string().optional(),
  edited_at: z.string().nullable().optional(),
  deleted_at: z.string().nullable().optional(),
  reply_to: ReplyPreviewSchema.nullable().optional(),
  attachment: ChatAttachmentSchema.nullable().optional(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const ChatUploadResponseSchema = z.object({
  name: z.string().optional(),
  filename: z.string().default('photo.jpg'),
  url: z.string().min(1),
  size: z.number().optional(),
  content_type: z.string().optional(),
});
export type ChatUploadResponse = z.infer<typeof ChatUploadResponseSchema>;

export const ChatTokenResponseSchema = z.object({
  chat_token: z.string().min(1),
});

export const ChatMemberSchema = z.object({
  topic: z.string(),
  peer_id: z.string(),
  peer_name: z.string(),
  peer_username: z.string().default(''),
  peer_avatar: z.string().nullable().optional(),
  peer_city: z.string().nullable().optional(),
  peer_role: z.string().optional(),
  verification_status: z.string().nullable().optional(),
});
export type ChatMember = z.infer<typeof ChatMemberSchema>;

export const ChatMembersResponseSchema = z.object({
  members: z.array(ChatMemberSchema).default([]),
});

export const DeleteConversationResponseSchema = z.object({
  status: z.string().optional(),
  topic: z.string().optional(),
});

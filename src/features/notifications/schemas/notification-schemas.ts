import { z } from 'zod';

export const NotificationItemSchema = z.object({
  id: z.string(),
  kind: z.string().default('general'),
  title: z.string().default('Notification'),
  body: z.string().nullable().optional(),
  message: z.string().nullable().optional(),
  link_url: z.string().nullable().optional(),
  is_read: z.boolean().default(false),
  created_at: z.string().nullable().optional(),
});
export type NotificationItem = z.infer<typeof NotificationItemSchema>;

export const NotificationsListResponseSchema = z.object({
  unread_count: z.number().default(0),
  notifications: z.array(NotificationItemSchema).default([]),
});
export type NotificationsListResponse = z.infer<typeof NotificationsListResponseSchema>;

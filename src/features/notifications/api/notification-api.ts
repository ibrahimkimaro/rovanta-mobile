import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api-client';
import {
  GenericStatusResponseSchema,
  type GenericStatusResponse,
} from '@/features/auth/schemas/auth-schemas';
import {
  NotificationsListResponseSchema,
  type NotificationsListResponse,
} from '../schemas/notification-schemas';

export function fetchNotificationsList(signal?: AbortSignal): Promise<NotificationsListResponse> {
  return apiGet('/api/notifications', {
    schema: NotificationsListResponseSchema,
    signal,
  });
}

export function markNotificationReadRequest(
  notifId: string,
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPatch(
    `/api/notifications/${encodeURIComponent(notifId)}/read`,
    {},
    { schema: GenericStatusResponseSchema, signal }
  );
}

export function markAllNotificationsReadRequest(
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiPost('/api/notifications/read-all', {}, { schema: GenericStatusResponseSchema, signal });
}

export function clearAllNotificationsRequest(
  signal?: AbortSignal
): Promise<GenericStatusResponse> {
  return apiDelete('/api/notifications', {}, { schema: GenericStatusResponseSchema, signal });
}

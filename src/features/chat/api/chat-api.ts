import { apiDelete, apiGet, apiPost, apiUploadFile } from '@/lib/api-client';
import {
  ChatMembersResponseSchema,
  ChatTokenResponseSchema,
  ChatUploadResponseSchema,
  ConversationSummarySchema,
  ConversationsResponseSchema,
  DeleteConversationResponseSchema,
  type ChatMember,
  type ChatUploadResponse,
  type ConversationSummary,
  type ConversationsResponse,
} from '../schemas/chat-schemas';

export function fetchConversations(signal?: AbortSignal): Promise<ConversationsResponse> {
  return apiGet('/api/chat/conversations', {
    schema: ConversationsResponseSchema,
    signal,
  });
}

export async function fetchFreshChatToken(signal?: AbortSignal): Promise<string> {
  const res = await apiGet('/api/auth/chat-token', {
    schema: ChatTokenResponseSchema,
    signal,
  });
  return res.chat_token;
}

export function uploadChatFileRequest(
  uri: string,
  mimeType: string,
  fileName: string,
  signal?: AbortSignal
): Promise<ChatUploadResponse> {
  const formData = new FormData();
  const filePart: { uri: string; name: string; type: string } = {
    uri,
    name: fileName,
    type: mimeType,
  };
  formData.append('file', filePart as unknown as Blob);
  return apiUploadFile('/api/uploads/chat-file', formData, {
    schema: ChatUploadResponseSchema,
    signal,
  });
}

export async function searchChatMembersRequest(
  query: string,
  signal?: AbortSignal
): Promise<ChatMember[]> {
  const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
  const res = await apiGet(`/api/chat/members${qs}`, {
    schema: ChatMembersResponseSchema,
    signal,
  });
  return res.members;
}

export function createChatGroupRequest(
  payload: { name: string; topic?: string; member_ids: string[] },
  signal?: AbortSignal
): Promise<ConversationSummary> {
  return apiPost('/api/chat/groups', payload, {
    schema: ConversationSummarySchema,
    signal,
  });
}

export function deleteConversationRequest(
  topic: string,
  signal?: AbortSignal
): Promise<void> {
  return apiDelete(
    `/api/chat/conversations?topic=${encodeURIComponent(topic)}`,
    {},
    {
      schema: DeleteConversationResponseSchema,
      signal,
    }
  ).then(() => undefined);
}

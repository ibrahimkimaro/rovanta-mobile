import { z } from 'zod';
import { apiPost } from '@/lib/api-client';

export interface AiTurnPayload {
  role: 'user' | 'assistant';
  content: string;
}

const QuickLinkSchema = z.object({
  label: z.string(),
  href: z.string(),
});
export type AiQuickLink = z.infer<typeof QuickLinkSchema>;

export const AiChatResponseSchema = z.object({
  reply: z.string(),
  provider: z.string().default('gemini'),
  model: z.string().default('gemini'),
  latency_ms: z.number().default(0),
  tools_used: z.array(z.string()).default([]),
  quick_links: z.array(QuickLinkSchema).default([]),
});
export type AiChatResponse = z.infer<typeof AiChatResponseSchema>;

const AiConsentResponseSchema = z.object({
  ok: z.boolean().default(true),
  ai_sensitive_access: z.boolean(),
});

export function sendAiChatRequest(
  message: string,
  history: AiTurnPayload[],
  signal?: AbortSignal
): Promise<AiChatResponse> {
  return apiPost(
    '/api/ai/chat',
    { message, history },
    { schema: AiChatResponseSchema, signal }
  );
}

export function updateAiConsentRequest(
  granted: boolean,
  signal?: AbortSignal
): Promise<{ ok: boolean; ai_sensitive_access: boolean }> {
  return apiPost(
    '/api/ai/consent',
    { granted },
    { schema: AiConsentResponseSchema, signal }
  );
}

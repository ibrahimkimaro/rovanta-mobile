import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import { useAuthStore } from '@/store/auth-store';
import {
  sendAiChatRequest,
  updateAiConsentRequest,
  type AiQuickLink,
  type AiTurnPayload,
} from '../api/ai-api';

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  quickLinks?: AiQuickLink[];
}

export const AI_STARTER_PROMPTS: readonly string[] = [
  'Find nearby verified drivers in Dar es Salaam',
  'Show my active bookings & trip status',
  'How do I verify my NIDA & Driving Licence?',
  'Check SUV & 4x4 vehicles available now',
];

function navigateInAppFromAiHref(href: string): void {
  const lower = href.toLowerCase();
  if (lower.includes('driver')) {
    router.push('/(app)/fleet');
    return;
  }
  if (lower.includes('booking') || lower.includes('trip')) {
    router.push('/(app)/bookings');
    return;
  }
  if (lower.includes('payment') || lower.includes('wallet')) {
    router.push('/finance/payments');
    return;
  }
  if (lower.includes('agreement') || lower.includes('contract')) {
    router.push('/finance/agreements');
    return;
  }
  if (lower.includes('kyc') || lower.includes('verif')) {
    router.push('/settings/kyc');
    return;
  }
  if (lower.includes('chat') || lower.includes('message')) {
    router.push('/(app)/messages');
    return;
  }
  router.push('/(app)/home');
}

export function useRovantaAi() {
  const user = useAuthStore((s) => s.user);
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Karibu${user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}! I am MyRydeLink AI. Ask me to find verified vehicles, locate nearby Pro Drivers, check your bookings, or guide you through NIDA verification.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [sensitiveAccess, setSensitiveAccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const chatMutation = useMutation({
    mutationFn: async (prompt: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const history: AiTurnPayload[] = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-10)
        .map((m) => ({ role: m.role, content: m.content }));

      return sendAiChatRequest(prompt, history, controller.signal);
    },
    onSuccess: (res) => {
      setError(null);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: 'assistant',
          content: res.reply,
          model: res.model,
          quickLinks: res.quick_links,
        },
      ]);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setError(mapped.message);
      }
    },
  });

  const consentMutation = useMutation({
    mutationFn: (granted: boolean) => updateAiConsentRequest(granted),
    onSuccess: (res) => {
      setSensitiveAccess(res.ai_sensitive_access);
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      setError(mapped.message);
    },
  });

  const sendPrompt = useCallback(
    (rawText?: string) => {
      const text = (rawText ?? input).trim();
      if (!text || chatMutation.isPending) return;
      setError(null);
      setInput('');
      setMessages((prev) => [
        ...prev,
        { id: `usr-${Date.now()}`, role: 'user', content: text },
      ]);
      chatMutation.mutate(text);
    },
    [chatMutation, input]
  );

  const toggleSensitiveAccess = useCallback(() => {
    if (consentMutation.isPending) return;
    consentMutation.mutate(!sensitiveAccess);
  }, [consentMutation, sensitiveAccess]);

  return {
    messages,
    input,
    setInput,
    isSending: chatMutation.isPending,
    sensitiveAccess,
    toggleSensitiveAccess,
    error,
    sendPrompt,
    openQuickLink: navigateInAppFromAiHref,
  };
}

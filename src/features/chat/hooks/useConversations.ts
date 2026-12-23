import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth-store';
import { fetchConversations } from '../api/chat-api';
import {
  ensureUserInboxSubscribed,
  onMobileInboxNotice,
  onOnlineIdsChange,
} from '../lib/phoenix-socket';
import type { ConversationSummary } from '../schemas/chat-schemas';

export function useConversations() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const chatToken = useAuthStore((s) => s.chatToken);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState('');
  const [onlineIds, setOnlineIds] = useState<string[]>([]);
  const [liveList, setLiveList] = useState<ConversationSummary[]>([]);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);

  const query = useQuery({
    queryKey: ['chat', 'conversations'],
    queryFn: ({ signal }) => fetchConversations(signal),
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (query.data?.conversations) {
      setLiveList(query.data.conversations);
    }
  }, [query.data]);

  // Connect to Phoenix user:<id> inbox and prepend brand-new senders in real time
  useEffect(() => {
    if (!user?.id || !chatToken) return;
    ensureUserInboxSubscribed(user.id, chatToken);

    const unsubOnline = onOnlineIdsChange(setOnlineIds);
    const unsubNotice = onMobileInboxNotice((msg) => {
      const preview = msg.text.trim() || 'New message';
      const ts = msg.inserted_at ?? new Date().toISOString();
      let isNewRoom = false;

      setLiveList((prev) => {
        const idx = prev.findIndex((c) => c.topic === msg.topic);
        if (idx >= 0) {
          const updated: ConversationSummary = {
            ...prev[idx],
            last_message: msg.is_group ? `${msg.author_name}: ${preview}` : preview,
            last_at: ts,
          };
          return [updated, ...prev.filter((_, i) => i !== idx)];
        }
        isNewRoom = true;
        const slug = msg.topic.replace(/^room:/, '');
        const newRoom: ConversationSummary = msg.is_group
          ? {
              topic: msg.topic,
              peer_id: msg.topic,
              peer_name: msg.group_name ?? slug,
              peer_username: slug,
              peer_role: 'group',
              kind: 'group',
              last_message: `${msg.author_name}: ${preview}`,
              last_at: ts,
            }
          : {
              topic: msg.topic,
              peer_id: msg.author_id,
              peer_name: msg.author_name || msg.author_username || 'Member',
              peer_username: msg.author_username,
              peer_role: 'member',
              kind: 'direct',
              last_message: preview,
              last_at: ts,
            };
        return [newRoom, ...prev];
      });

      if (isNewRoom) {
        void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
      }
    });

    return () => {
      unsubOnline();
      unsubNotice();
    };
  }, [user?.id, chatToken, queryClient]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return liveList;
    return liveList.filter(
      (c) =>
        c.peer_name.toLowerCase().includes(q) ||
        (c.last_message ?? '').toLowerCase().includes(q)
    );
  }, [liveList, search]);

  const refresh = useCallback(async () => {
    setIsManualRefreshing(true);
    try {
      await query.refetch();
    } finally {
      setIsManualRefreshing(false);
    }
  }, [query]);

  return {
    conversations: filtered,
    onlineIds,
    search,
    setSearch,
    isLoading: query.isLoading,
    isRefreshing: isManualRefreshing,
    refresh,
  };
}

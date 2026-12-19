import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { mapApiError } from '@/lib/errors';
import {
  createChatGroupRequest,
  deleteConversationRequest,
  searchChatMembersRequest,
} from '../api/chat-api';
import type { ChatMember } from '../schemas/chat-schemas';

export function useChatActions(modalOpen: boolean) {
  const queryClient = useQueryClient();
  const [memberQuery, setMemberQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groupTopic, setGroupTopic] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<ChatMember[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(memberQuery.trim()), 260);
    return () => clearTimeout(timer);
  }, [memberQuery]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const membersQuery = useQuery({
    queryKey: ['chat', 'members', debouncedQuery],
    queryFn: ({ signal }) => searchChatMembersRequest(debouncedQuery, signal),
    enabled: modalOpen,
    staleTime: 30_000,
  });

  const toggleMemberSelection = useCallback((member: ChatMember) => {
    setSelectedMembers((prev) => {
      const exists = prev.some((m) => m.peer_id === member.peer_id);
      return exists ? prev.filter((m) => m.peer_id !== member.peer_id) : [...prev, member];
    });
  }, []);

  const removeSelectedMember = useCallback((peerId: string) => {
    setSelectedMembers((prev) => prev.filter((m) => m.peer_id !== peerId));
  }, []);

  const resetGroupForm = useCallback(() => {
    setGroupName('');
    setGroupTopic('');
    setSelectedMembers([]);
    setMemberQuery('');
    setActionError(null);
  }, []);

  const createGroupMutation = useMutation({
    mutationFn: async () => {
      const cleanName = groupName.trim();
      if (cleanName.length < 2) {
        throw new Error('Enter a group name (at least 2 characters).');
      }
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return createChatGroupRequest(
        {
          name: cleanName,
          topic: groupTopic.trim(),
          member_ids: selectedMembers.map((m) => m.peer_id),
        },
        controller.signal
      );
    },
    onSuccess: (created) => {
      setActionError(null);
      resetGroupForm();
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
      router.push({
        pathname: '/chat/thread',
        params: {
          topic: created.topic,
          peerName: created.peer_name,
          peerAvatar: created.peer_avatar ?? '',
          peerId: created.peer_id,
        },
      });
    },
    onError: (err: unknown) => {
      const mapped = mapApiError(err);
      if (mapped.code !== 'CANCELLED') {
        setActionError(mapped.message);
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (topic: string) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      return deleteConversationRequest(topic, controller.signal);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['chat', 'conversations'] });
    },
  });

  return {
    memberQuery,
    setMemberQuery,
    members: membersQuery.data ?? [],
    isLoadingMembers: membersQuery.isLoading,
    groupName,
    setGroupName,
    groupTopic,
    setGroupTopic,
    selectedMembers,
    toggleMemberSelection,
    removeSelectedMember,
    resetGroupForm,
    actionError,
    isCreatingGroup: createGroupMutation.isPending,
    handleCreateGroup: () => {
      if (!createGroupMutation.isPending) {
        setActionError(null);
        createGroupMutation.mutate();
      }
    },
    handleDeleteConversation: (topic: string) => {
      if (!deleteMutation.isPending) {
        deleteMutation.mutate(topic);
      }
    },
  };
}

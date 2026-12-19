import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { ChatFabModals } from '@/features/chat/components/ChatFabModals';
import { useChatActions } from '@/features/chat/hooks/useChatActions';
import { useConversations } from '@/features/chat/hooks/useConversations';
import type { ChatMember, ConversationSummary } from '@/features/chat/schemas/chat-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

function formatShortTime(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (d.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

interface ParsedLastMessage {
  text: string;
  isMissedCall: boolean;
  isCompletedCall: boolean;
  isVideo: boolean;
}

function parseLastMessagePreview(raw?: string | null): ParsedLastMessage {
  const trimmed = (raw ?? '').trim();
  const match = trimmed.match(/^\[\[CALL_LOG:(completed|missed):(audio|video):([^\]]*)\]\]$/);
  if (match) {
    const missed = match[1] === 'missed';
    const isVideo = match[2] === 'video';
    const meta = match[3] || '';
    return {
      text: missed
        ? `Missed ${isVideo ? 'video' : 'voice'} call`
        : `${isVideo ? 'Video' : 'Voice'} call${meta ? ` · ${meta}` : ''}`,
      isMissedCall: missed,
      isCompletedCall: !missed,
      isVideo,
    };
  }
  return {
    text: trimmed || 'Start chatting...',
    isMissedCall: false,
    isCompletedCall: false,
    isVideo: false,
  };
}

export default function MessagesTabScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const { conversations, onlineIds, search, setSearch, isLoading, isRefreshing, refresh } =
    useConversations();
  const [fabOpen, setFabOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'find' | 'group' | null>(null);
  const actions = useChatActions(modalMode !== null);

  const keyExtractor = useCallback((item: ConversationSummary) => item.topic, []);

  const openChat = useCallback(
    (topic: string, peerName: string, peerAvatar: string, peerId: string) => {
      setModalMode(null);
      setFabOpen(false);
      router.push({
        pathname: '/chat/thread',
        params: { topic, peerName, peerAvatar, peerId },
      });
    },
    []
  );

  const handleStartDirectChat = useCallback(
    (member: ChatMember) => {
      openChat(member.topic, member.peer_name, member.peer_avatar ?? '', member.peer_id);
    },
    [openChat]
  );

  const confirmDeleteRoom = useCallback(
    (item: ConversationSummary) => {
      const isGroup = item.kind === 'group' || item.topic.startsWith('room:');
      Alert.alert(
        isGroup ? 'Leave Group?' : 'Delete Chat?',
        isGroup
          ? `Leave "${item.peer_name}"? You will no longer receive messages from this group.`
          : `Clear conversation history with ${item.peer_name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: isGroup ? 'Leave' : 'Delete',
            style: 'destructive',
            onPress: () => actions.handleDeleteConversation(item.topic),
          },
        ]
      );
    },
    [actions]
  );

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<ConversationSummary>) => {
      const isGroup = item.kind === 'group' || item.topic.startsWith('room:');
      const isOnline = !isGroup && onlineIds.includes(item.peer_id);
      const preview = parseLastMessagePreview(item.last_message);

      return (
        <Pressable
          onPress={() => openChat(item.topic, item.peer_name, item.peer_avatar ?? '', item.peer_id)}
          onLongPress={() => confirmDeleteRoom(item)}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
            pressed && { opacity: 0.78 },
          ]}
        >
          <View style={styles.avatarBox}>
            <UserAvatar avatarUrl={item.peer_avatar} fullName={item.peer_name} size={48} />
            {isOnline ? (
              <View
                style={[
                  styles.onlineDot,
                  { backgroundColor: colors.success, borderColor: colors.bgCard },
                ]}
              />
            ) : null}
          </View>

          <View style={styles.info}>
            <View style={styles.topRow}>
              <View style={styles.nameCluster}>
                <Text style={[styles.name, { color: colors.textPrimary }]} numberOfLines={1}>
                  {item.peer_name}
                </Text>
                {isGroup ? (
                  <View style={[styles.statusBadge, { backgroundColor: colors.bgInput }]}>
                    <Text style={[styles.statusBadgeText, { color: colors.textSecondary }]}>
                      Group
                    </Text>
                  </View>
                ) : isOnline ? (
                  <View style={[styles.statusBadge, { backgroundColor: colors.successMuted }]}>
                    <Text style={[styles.statusBadgeText, { color: colors.successText }]}>
                      Online
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={[styles.time, { color: colors.textMuted }]}>
                {formatShortTime(item.last_at)}
              </Text>
            </View>

            <View style={styles.previewRow}>
              {preview.isMissedCall ? (
                <Ionicons
                  name={preview.isVideo ? 'videocam-off-outline' : 'call-outline'}
                  size={14}
                  color={colors.danger}
                />
              ) : preview.isCompletedCall ? (
                <Ionicons
                  name={preview.isVideo ? 'videocam-outline' : 'call-outline'}
                  size={14}
                  color={colors.success}
                />
              ) : null}
              <Text
                style={[
                  styles.preview,
                  {
                    color: preview.isMissedCall ? colors.danger : colors.textSecondary,
                    fontWeight: preview.isMissedCall ? '700' : '400',
                  },
                ]}
                numberOfLines={1}
              >
                {preview.text}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    },
    [colors, confirmDeleteRoom, onlineIds, openChat]
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
          {t('messages_title')}
        </Text>
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search-outline" size={17} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('messages_search')}
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
        </View>
      </View>

      {isLoading ? (
        <ListSkeleton count={5} />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />
          }
          ListEmptyComponent={
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Ionicons name="chatbubbles-outline" size={30} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
                No conversations yet
              </Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Tap the + button below to find a user or create a group chat.
              </Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button (Find User & Create Group) */}
      <View style={styles.fabContainer} pointerEvents="box-none">
        {fabOpen ? (
          <View style={styles.fabMenu}>
            <Pressable
              onPress={() => {
                setFabOpen(false);
                actions.resetGroupForm();
                setModalMode('group');
              }}
              style={[
                styles.fabPill,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Ionicons name="people-outline" size={17} color={colors.textPrimary} />
              <Text style={[styles.fabPillText, { color: colors.textPrimary }]}>Create Group</Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setFabOpen(false);
                actions.setMemberQuery('');
                setModalMode('find');
              }}
              style={[
                styles.fabPill,
                { backgroundColor: colors.bgCard, borderColor: colors.border },
              ]}
            >
              <Ionicons name="person-add-outline" size={17} color={colors.textPrimary} />
              <Text style={[styles.fabPillText, { color: colors.textPrimary }]}>Find User</Text>
            </Pressable>
          </View>
        ) : null}

        <Pressable
          onPress={() => setFabOpen((prev) => !prev)}
          style={[styles.fabBtn, { backgroundColor: colors.accent }]}
          accessibilityRole="button"
          accessibilityLabel="New chat or group"
        >
          <Ionicons
            name={fabOpen ? 'close' : 'add'}
            size={26}
            color={colors.accentOnPrimary}
          />
        </Pressable>
      </View>

      <ChatFabModals
        mode={modalMode}
        onClose={() => setModalMode(null)}
        onlineIds={onlineIds}
        memberQuery={actions.memberQuery}
        setMemberQuery={actions.setMemberQuery}
        members={actions.members}
        isLoadingMembers={actions.isLoadingMembers}
        groupName={actions.groupName}
        setGroupName={actions.setGroupName}
        groupTopic={actions.groupTopic}
        setGroupTopic={actions.setGroupTopic}
        selectedMembers={actions.selectedMembers}
        onToggleMember={actions.toggleMemberSelection}
        onRemoveMember={actions.removeSelectedMember}
        onStartDirectChat={handleStartDirectChat}
        onCreateGroup={actions.handleCreateGroup}
        isCreatingGroup={actions.isCreatingGroup}
        error={actions.actionError}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.md,
    paddingBottom: RovantaSpacing.sm,
    gap: 10,
  },
  screenTitle: { ...RovantaTypography.title },
  searchBar: {
    height: 42,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13.5 },
  listContent: { padding: RovantaSpacing.lg, paddingBottom: 150, gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    gap: 12,
  },
  avatarBox: { position: 'relative' },
  onlineDot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
  },
  info: { flex: 1, gap: 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  nameCluster: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  name: { fontSize: 14.5, fontWeight: '700', flexShrink: 1 },
  statusBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 999 },
  statusBadgeText: { fontSize: 9.5, fontWeight: '800' },
  time: { fontSize: 11, fontWeight: '500' },
  previewRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  preview: { fontSize: 12.5, flex: 1 },
  emptyCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
  fabContainer: {
    position: 'absolute',
    right: 18,
    bottom: 102,
    alignItems: 'flex-end',
    gap: 10,
  },
  fabMenu: { alignItems: 'flex-end', gap: 8 },
  fabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  fabPillText: { fontSize: 13, fontWeight: '700' },
  fabBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 8,
  },
});

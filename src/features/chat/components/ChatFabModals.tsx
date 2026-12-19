import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BrandButton } from '@/components/ui/BrandButton';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { ChatMember } from '../schemas/chat-schemas';

interface ChatFabModalsProps {
  mode: 'find' | 'group' | null;
  onClose: () => void;
  onlineIds: string[];
  memberQuery: string;
  setMemberQuery: (v: string) => void;
  members: ChatMember[];
  isLoadingMembers: boolean;
  groupName: string;
  setGroupName: (v: string) => void;
  groupTopic: string;
  setGroupTopic: (v: string) => void;
  selectedMembers: ChatMember[];
  onToggleMember: (member: ChatMember) => void;
  onRemoveMember: (peerId: string) => void;
  onStartDirectChat: (member: ChatMember) => void;
  onCreateGroup: () => void;
  isCreatingGroup: boolean;
  error: string | null;
}

export function ChatFabModals({
  mode,
  onClose,
  onlineIds,
  memberQuery,
  setMemberQuery,
  members,
  isLoadingMembers,
  groupName,
  setGroupName,
  groupTopic,
  setGroupTopic,
  selectedMembers,
  onToggleMember,
  onRemoveMember,
  onStartDirectChat,
  onCreateGroup,
  isCreatingGroup,
  error,
}: ChatFabModalsProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  const renderMember = ({ item }: ListRenderItemInfo<ChatMember>): React.ReactElement => {
    const isOnline = onlineIds.includes(item.peer_id);
    const isSelected = selectedMembers.some((m) => m.peer_id === item.peer_id);

    return (
      <Pressable
        onPress={() => {
          if (mode === 'find') {
            onStartDirectChat(item);
          } else {
            onToggleMember(item);
          }
        }}
        style={[
          styles.memberRow,
          {
            backgroundColor: isSelected && mode === 'group' ? colors.accentMuted : colors.bgInput,
            borderColor: isSelected && mode === 'group' ? colors.accent : colors.border,
          },
        ]}
      >
        <View style={styles.avatarWrap}>
          <UserAvatar avatarUrl={item.peer_avatar} fullName={item.peer_name} size={40} />
          {isOnline ? (
            <View
              style={[
                styles.dot,
                { backgroundColor: colors.success, borderColor: colors.bgCard },
              ]}
            />
          ) : null}
        </View>

        <View style={styles.flex}>
          <Text style={[styles.memberName, { color: colors.textPrimary }]} numberOfLines={1}>
            {item.peer_name}
          </Text>
          <Text style={[styles.memberMeta, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.peer_role ? item.peer_role.toUpperCase() : 'MEMBER'}
            {item.peer_city ? ` · ${item.peer_city}` : ''}
            {isOnline ? ' · Online' : ''}
          </Text>
        </View>

        {mode === 'group' ? (
          <Ionicons
            name={isSelected ? 'checkmark-circle' : 'add-circle-outline'}
            size={22}
            color={isSelected ? colors.accent : colors.textMuted}
          />
        ) : (
          <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.textPrimary} />
        )}
      </Pressable>
    );
  };

  return (
    <Modal visible={mode !== null} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
              {mode === 'group' ? 'Create New Group' : 'Find User to Chat'}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={colors.textSecondary} />
            </Pressable>
          </View>

          {mode === 'group' ? (
            <View style={styles.groupInputs}>
              <TextInput
                value={groupName}
                onChangeText={setGroupName}
                placeholder="Group name (e.g. Arusha Safari Fleet)"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
                ]}
              />
              <TextInput
                value={groupTopic}
                onChangeText={setGroupTopic}
                placeholder="Group description (optional)"
                placeholderTextColor={colors.textMuted}
                style={[
                  styles.input,
                  { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
                ]}
              />

              {selectedMembers.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipsRow}
                >
                  {selectedMembers.map((m) => (
                    <View
                      key={m.peer_id}
                      style={[
                        styles.chip,
                        { backgroundColor: colors.accentMuted, borderColor: colors.accentBorder },
                      ]}
                    >
                      <Text style={[styles.chipText, { color: colors.textPrimary }]} numberOfLines={1}>
                        {m.peer_name}
                      </Text>
                      <Pressable
                        onPress={() => onRemoveMember(m.peer_id)}
                        hitSlop={6}
                        accessibilityLabel={`Remove ${m.peer_name}`}
                      >
                        <Ionicons name="close-circle" size={16} color={colors.danger} />
                      </Pressable>
                    </View>
                  ))}
                </ScrollView>
              ) : null}
            </View>
          ) : null}

          <View
            style={[
              styles.searchRow,
              { backgroundColor: colors.bgInput, borderColor: colors.border },
            ]}
          >
            <Ionicons name="search-outline" size={16} color={colors.textMuted} />
            <TextInput
              value={memberQuery}
              onChangeText={setMemberQuery}
              placeholder="Search owners, drivers or renters..."
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
          </View>

          {error ? <Text style={[styles.errText, { color: colors.danger }]}>{error}</Text> : null}

          {isLoadingMembers ? (
            <ActivityIndicator color={colors.accent} style={styles.loader} />
          ) : (
            <FlatList
              data={members}
              keyExtractor={(item) => item.peer_id}
              renderItem={renderMember}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                  No matching users found.
                </Text>
              }
            />
          )}

          {mode === 'group' ? (
            <BrandButton
              label={`Create Group (${selectedMembers.length + 1})`}
              icon="people-outline"
              onPress={onCreateGroup}
              loading={isCreatingGroup}
              compact
            />
          ) : null}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.58)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    padding: RovantaSpacing.lg,
    paddingBottom: 28,
    gap: 10,
    maxHeight: '84%',
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontSize: 16.5, fontWeight: '800' },
  groupInputs: { gap: 8 },
  input: {
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  chipsRow: { gap: 6, paddingVertical: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 12, fontWeight: '700', maxWidth: 120 },
  searchRow: {
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13.5 },
  errText: { fontSize: 12, fontWeight: '600' },
  loader: { paddingVertical: 24 },
  list: { maxHeight: 300 },
  listContent: { gap: 7, paddingBottom: 6 },
  memberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  avatarWrap: { position: 'relative' },
  dot: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 2,
  },
  flex: { flex: 1 },
  memberName: { fontSize: 13.5, fontWeight: '700' },
  memberMeta: { fontSize: 11 },
  emptyText: { textAlign: 'center', paddingVertical: 20, fontSize: 12.5 },
});

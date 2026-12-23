import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import {
  AI_STARTER_PROMPTS,
  useRovantaAi,
  type AiChatMessage,
} from '@/features/ai/hooks/useRovantaAi';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

export default function RovantaAiScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const ai = useRovantaAi();

  const invertedMessages = useMemo(() => [...ai.messages].reverse(), [ai.messages]);
  const keyExtractor = useCallback((item: AiChatMessage) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<AiChatMessage>) => {
      const isUser = item.role === 'user';
      return (
        <View style={[styles.row, isUser ? styles.rowUser : styles.rowAi]}>
          <View
            style={[
              styles.bubble,
              isUser
                ? { backgroundColor: colors.accent }
                : { backgroundColor: colors.bgCard, borderColor: colors.border, borderWidth: 1 },
            ]}
          >
            {!isUser ? (
              <View style={styles.aiTagRow}>
                <Ionicons name="hardware-chip-outline" size={13} color={colors.textSecondary} />
                <Text style={[styles.aiTag, { color: colors.textSecondary }]}>
                  MyRydeLink AI{item.model ? ` · ${item.model}` : ''}
                </Text>
              </View>
            ) : null}

            <Text
              style={[
                styles.msgText,
                { color: isUser ? colors.accentOnPrimary : colors.textPrimary },
              ]}
            >
              {item.content}
            </Text>

            {!isUser && item.quickLinks && item.quickLinks.length > 0 ? (
              <View style={styles.linksRow}>
                {item.quickLinks.map((lnk, idx) => (
                  <Pressable
                    key={`${lnk.href}-${idx}`}
                    onPress={() => ai.openQuickLink(lnk.href)}
                    style={[
                      styles.linkChip,
                      { backgroundColor: colors.bgInput, borderColor: colors.border },
                    ]}
                  >
                    <Text style={[styles.linkChipText, { color: colors.textPrimary }]}>
                      {lnk.label}
                    </Text>
                    <Ionicons name="arrow-forward" size={13} color={colors.textSecondary} />
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        </View>
      );
    },
    [ai, colors]
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.iconBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={19} color={colors.textPrimary} />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{t('ai_title')}</Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>{t('ai_subtitle')}</Text>
        </View>

        <Pressable
          onPress={ai.toggleSensitiveAccess}
          style={[
            styles.consentPill,
            {
              backgroundColor: ai.sensitiveAccess ? colors.successMuted : colors.bgElevated,
              borderColor: ai.sensitiveAccess ? colors.success : colors.border,
            },
          ]}
          accessibilityLabel="Toggle AI account data permission"
        >
          <Ionicons
            name={ai.sensitiveAccess ? 'lock-open-outline' : 'lock-closed-outline'}
            size={13}
            color={ai.sensitiveAccess ? colors.success : colors.textSecondary}
          />
          <Text
            style={[
              styles.consentText,
              { color: ai.sensitiveAccess ? colors.successText : colors.textSecondary },
            ]}
          >
            {ai.sensitiveAccess ? 'Full Access' : 'Private'}
          </Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 4 : 0}
      >
        <FlatList
          data={invertedMessages}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          inverted
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          showsVerticalScrollIndicator={false}
        />

        {/* Quick Starter Prompts */}
        {ai.messages.length <= 2 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.promptsRow}
            style={styles.promptsWrap}
          >
            {AI_STARTER_PROMPTS.map((prompt) => (
              <Pressable
                key={prompt}
                onPress={() => ai.sendPrompt(prompt)}
                disabled={ai.isSending}
                style={[
                  styles.promptChip,
                  { backgroundColor: colors.bgCard, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.promptText, { color: colors.textPrimary }]}>{prompt}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {ai.isSending ? (
          <View style={[styles.thinkingBar, { backgroundColor: colors.bgElevated }]}>
            <ActivityIndicator size="small" color={colors.accent} />
            <Text style={[styles.thinkingText, { color: colors.textSecondary }]}>
              MyRydeLink AI is checking live data...
            </Text>
          </View>
        ) : null}

        {ai.error ? (
          <View style={[styles.thinkingBar, { backgroundColor: colors.dangerMuted }]}>
            <Text style={[styles.thinkingText, { color: colors.dangerText }]}>{ai.error}</Text>
          </View>
        ) : null}

        {/* Composer */}
        <View style={[styles.composer, { borderTopColor: colors.borderSubtle }]}>
          <TextInput
            value={ai.input}
            onChangeText={ai.setInput}
            placeholder={t('ai_placeholder')}
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.bgCard, borderColor: colors.border, color: colors.textPrimary },
            ]}
            multiline
            maxLength={1500}
          />
          <Pressable
            onPress={() => ai.sendPrompt()}
            disabled={!ai.input.trim() || ai.isSending}
            style={[
              styles.sendBtn,
              {
                backgroundColor: colors.accent,
                opacity: ai.input.trim() && !ai.isSending ? 1 : 0.45,
              },
            ]}
            accessibilityLabel="Send prompt to MyRydeLink AI"
          >
            <Ionicons name="arrow-up" size={20} color={colors.accentOnPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: RovantaSpacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  title: { fontSize: 16, fontWeight: '800' },
  sub: { fontSize: 11 },
  consentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  consentText: { fontSize: 10.5, fontWeight: '700' },
  listContent: { padding: 14, gap: 10 },
  row: { flexDirection: 'row' },
  rowUser: { justifyContent: 'flex-end' },
  rowAi: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '86%',
    borderRadius: 16,
    paddingHorizontal: 13,
    paddingVertical: 10,
    gap: 6,
  },
  aiTagRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  aiTag: { fontSize: 10.5, fontWeight: '700' },
  msgText: { fontSize: 14, lineHeight: 20 },
  linksRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  linkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  linkChipText: { fontSize: 12, fontWeight: '700' },
  promptsWrap: { maxHeight: 46 },
  promptsRow: { paddingHorizontal: 14, gap: 8, alignItems: 'center', paddingVertical: 4 },
  promptChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  promptText: { fontSize: 12, fontWeight: '600' },
  thinkingBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  thinkingText: { fontSize: 12, fontWeight: '600' },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderTopWidth: 1,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 110,
    borderRadius: 21,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

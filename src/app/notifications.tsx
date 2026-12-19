import React, { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ListSkeleton } from '@/components/ui/SkeletonCard';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import type { NotificationItem } from '@/features/notifications/schemas/notification-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

function iconForKind(kind: string): keyof typeof Ionicons.glyphMap {
  const k = kind.toLowerCase();
  if (k.includes('chat') || k.includes('message')) return 'chatbubbles-outline';
  if (k.includes('payment') || k.includes('payout')) return 'card-outline';
  if (k.includes('agreement') || k.includes('contract')) return 'document-text-outline';
  if (k.includes('driver')) return 'navigate-outline';
  if (k.includes('kyc') || k.includes('verif')) return 'shield-checkmark-outline';
  return 'notifications-outline';
}

export default function NotificationsScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const n = useNotifications();

  const keyExtractor = useCallback((item: NotificationItem) => item.id, []);

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<NotificationItem>) => (
      <Pressable
        onPress={() => n.handlePressNotification(item)}
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: item.is_read ? colors.bgCard : colors.accentMuted,
            borderColor: item.is_read ? colors.border : colors.accentBorder,
          },
          pressed && { opacity: 0.78 },
        ]}
      >
        <View style={[styles.iconBox, { backgroundColor: colors.bgInput }]}>
          <Ionicons name={iconForKind(item.kind)} size={19} color={colors.textPrimary} />
        </View>
        <View style={styles.textBlock}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.is_read ? (
              <View style={[styles.unreadDot, { backgroundColor: colors.accent }]} />
            ) : null}
          </View>
          {item.body || item.message ? (
            <Text style={[styles.body, { color: colors.textSecondary }]} numberOfLines={2}>
              {item.body || item.message}
            </Text>
          ) : null}
        </View>
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      </Pressable>
    ),
    [colors, n]
  );

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          style={[styles.backBtn, { backgroundColor: colors.bgElevated, borderColor: colors.border }]}
        >
          <Ionicons name="arrow-back" size={19} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.screenTitle, { color: colors.textPrimary }]}>
            {t('notifications_title')}
          </Text>
          <Text style={[styles.sub, { color: colors.textSecondary }]}>
            {n.unreadCount} {t('notifications_unread')}
          </Text>
        </View>
        {n.notifications.length > 0 ? (
          <View style={styles.headerActions}>
            {n.unreadCount > 0 ? (
              <Pressable onPress={n.handleMarkAllRead} disabled={n.isBusy} hitSlop={8}>
                <Text style={[styles.actionLink, { color: colors.textPrimary }]}>
                  {t('notifications_read_all')}
                </Text>
              </Pressable>
            ) : null}
            <Pressable onPress={n.handleClearAll} disabled={n.isBusy} hitSlop={8}>
              <Text style={[styles.actionLink, { color: colors.danger }]}>
                {t('notifications_clear')}
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {n.isLoading ? (
        <ListSkeleton count={5} />
      ) : (
        <FlatList
          data={n.notifications}
          keyExtractor={keyExtractor}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={n.isRefreshing} onRefresh={n.refresh} tintColor={colors.accent} />
          }
          ListEmptyComponent={
            <View style={[styles.emptyCard, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
              <Ionicons name="notifications-off-outline" size={30} color={colors.textMuted} />
              <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>All caught up</Text>
              <Text style={[styles.emptySub, { color: colors.textSecondary }]}>
                Booking alerts, messages, payments, and driver updates will appear here.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: RovantaSpacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: { flex: 1 },
  screenTitle: { fontSize: 18.5, fontWeight: '800' },
  sub: { fontSize: 11.5 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  actionLink: { fontSize: 12.5, fontWeight: '700' },
  listContent: { padding: RovantaSpacing.lg, gap: 10, paddingBottom: 40 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    gap: 11,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 13.5, fontWeight: '700', flex: 1 },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  body: { fontSize: 12, lineHeight: 17 },
  emptyCard: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700' },
  emptySub: { ...RovantaTypography.caption, textAlign: 'center' },
});

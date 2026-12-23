import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, SlideInUp } from 'react-native-reanimated';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { answerMobileCall } from '@/features/chat/lib/calls';
import {
  declineIncomingCallOnSocket,
  ensureUserInboxSubscribed,
  onIncomingCallChange,
  type IncomingCallPayload,
} from '@/features/chat/lib/phoenix-socket';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useAuthStore } from '@/store/auth-store';

export function IncomingCallOverlay(): React.ReactElement | null {
  const { colors } = useRovantaTheme();
  const user = useAuthStore((s) => s.user);
  const chatToken = useAuthStore((s) => s.chatToken);
  const [incoming, setIncoming] = useState<IncomingCallPayload | null>(null);

  useEffect(() => {
    if (!user?.id || !chatToken) return;
    ensureUserInboxSubscribed(user.id, chatToken);
    return onIncomingCallChange(setIncoming);
  }, [user?.id, chatToken]);

  if (!incoming || !chatToken) return null;

  const isVideo = incoming.media === 'video';

  return (
    <Modal visible transparent animationType="none" statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Animated.View
          entering={SlideInUp.duration(260)}
          style={[
            styles.card,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <UserAvatar fullName={incoming.caller.name} size={74} borderWidth={2.5} />
          <Text style={[styles.eyebrow, { color: colors.textSecondary }]}>
            INCOMING {isVideo ? 'VIDEO' : 'VOICE'} CALL
          </Text>
          <Text style={[styles.name, { color: colors.textPrimary }]}>
            {incoming.caller.name}
          </Text>
          <Text style={[styles.encrypted, { color: colors.textMuted }]}>
            End-to-end encrypted via MyRydeLink
          </Text>

          <View style={styles.actions}>
            <Pressable
              onPress={() => declineIncomingCallOnSocket(incoming.call_id)}
              style={[styles.circleBtn, { backgroundColor: '#E11D48' }]}
              accessibilityLabel="Decline call"
            >
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </Pressable>

            <Pressable
              onPress={() =>
                answerMobileCall({
                  callId: incoming.call_id,
                  caller: { id: incoming.caller.id, name: incoming.caller.name },
                  media: incoming.media,
                  chatToken,
                })
              }
              style={[styles.circleBtn, { backgroundColor: '#10B981' }]}
              accessibilityLabel="Answer call"
            >
              <Ionicons name={isVideo ? 'videocam' : 'call'} size={26} color="#FFFFFF" />
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: RovantaSpacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 330,
    borderRadius: RovantaRadius.xl,
    borderWidth: 1,
    padding: RovantaSpacing.xl,
    alignItems: 'center',
    gap: 8,
  },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 6 },
  name: { fontSize: 22, fontWeight: '800', textAlign: 'center' },
  encrypted: { fontSize: 11.5, marginBottom: 16 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 44,
    marginTop: 8,
  },
  circleBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

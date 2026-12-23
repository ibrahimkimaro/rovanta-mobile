import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { BrandButton } from '@/components/ui/BrandButton';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface SignOutDialogProps {
  visible: boolean;
  fullName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  roleLabel: string;
  isLoggingOut: boolean;
  onStay: () => void;
  onConfirmSignOut: () => void;
}

export function SignOutDialog({
  visible,
  fullName,
  email,
  avatarUrl,
  roleLabel,
  isLoggingOut,
  onStay,
  onConfirmSignOut,
}: SignOutDialogProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isLoggingOut) onStay();
      }}
    >
      <Animated.View entering={FadeIn.duration(180)} style={styles.backdrop}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (!isLoggingOut) onStay();
          }}
        />
        <Animated.View
          entering={ZoomIn.duration(220)}
          style={[
            styles.card,
            { backgroundColor: colors.bgCard, borderColor: colors.border },
          ]}
        >
          <View style={[styles.iconHalo, { backgroundColor: colors.dangerMuted }]}>
            <Ionicons name="log-out-outline" size={26} color={colors.danger} />
          </View>

          <Text style={[styles.title, { color: colors.textPrimary }]}>Leave MyRydeLink?</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Review your active session before signing out. Your saved preferences stay safe on your
            account.
          </Text>

          {/* Session Preview Card */}
          <View
            style={[
              styles.previewBox,
              { backgroundColor: colors.bgInput, borderColor: colors.border },
            ]}
          >
            <UserAvatar avatarUrl={avatarUrl} fullName={fullName} size={44} />
            <View style={styles.previewText}>
              <Text style={[styles.previewName, { color: colors.textPrimary }]} numberOfLines={1}>
                {fullName ?? 'MyRydeLink Member'}
              </Text>
              <Text
                style={[styles.previewEmail, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {email ?? ''}
              </Text>
              <Text style={[styles.previewRole, { color: colors.accent }]}>
                Active workspace: {roleLabel}
              </Text>
            </View>
          </View>

          <View style={styles.actions}>
            <BrandButton
              label="Stay Signed In"
              onPress={onStay}
              disabled={isLoggingOut}
              compact
            />

            <Pressable
              onPress={onConfirmSignOut}
              disabled={isLoggingOut}
              style={({ pressed }) => [
                styles.signOutWrap,
                (pressed || isLoggingOut) && { opacity: 0.72 },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Confirm sign out"
            >
              <LinearGradient
                colors={['#E11D48', '#9F1239']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signOutGrad}
              >
                <Ionicons name="log-out-outline" size={17} color="#FFFFFF" />
                <Text style={styles.signOutText}>
                  {isLoggingOut ? 'Signing Out...' : 'Yes, Sign Out'}
                </Text>
              </LinearGradient>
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
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: RovantaSpacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    borderRadius: RovantaRadius.xl,
    borderWidth: 1,
    padding: RovantaSpacing.lg,
    alignItems: 'center',
  },
  iconHalo: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    ...RovantaTypography.title,
    fontSize: 20,
    textAlign: 'center',
  },
  subtitle: {
    ...RovantaTypography.caption,
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: RovantaSpacing.md,
  },
  previewBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    marginBottom: RovantaSpacing.lg,
  },
  previewText: { flex: 1 },
  previewName: { ...RovantaTypography.label, fontSize: 14 },
  previewEmail: { fontSize: 12, marginTop: 1 },
  previewRole: { fontSize: 11, fontWeight: '700', marginTop: 3 },
  actions: {
    width: '100%',
    gap: 10,
  },
  signOutWrap: {
    borderRadius: RovantaRadius.md,
    overflow: 'hidden',
  },
  signOutGrad: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  signOutText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '700',
  },
});

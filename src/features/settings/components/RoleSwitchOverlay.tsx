import React, { useEffect } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface RoleVisual {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

function getRoleVisual(role?: string | null): RoleVisual {
  if (role === 'business') return { label: 'Vehicle Owner', icon: 'key-outline' };
  if (role === 'driver') return { label: 'Pro Driver', icon: 'navigate-outline' };
  return { label: 'Renter', icon: 'car-outline' };
}

interface RoleSwitchOverlayProps {
  visible: boolean;
  fromRole: string;
  toRole?: string;
  avatarUrl?: string | null;
  fullName?: string | null;
}

export function RoleSwitchOverlay({
  visible,
  fromRole,
  toRole,
  avatarUrl,
  fullName,
}: RoleSwitchOverlayProps): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();
  const from = getRoleVisual(fromRole);
  const to = getRoleVisual(toRole);

  const pulse = useSharedValue(1);
  const arrowX = useSharedValue(0);
  const barProgress = useSharedValue(0.15);

  useEffect(() => {
    if (!visible) return;
    pulse.value = withRepeat(
      withSequence(
        withTiming(1.07, { duration: 620, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 620, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    arrowX.value = withRepeat(
      withSequence(
        withTiming(6, { duration: 460, easing: Easing.inOut(Easing.ease) }),
        withTiming(-2, { duration: 460, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      false
    );
    barProgress.value = 0.15;
    barProgress.value = withTiming(0.95, {
      duration: 1400,
      easing: Easing.out(Easing.cubic),
    });
  }, [visible, pulse, arrowX, barProgress]);

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  const arrowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: arrowX.value }],
  }));

  const barStyle = useAnimatedStyle(() => ({
    width: `${Math.round(barProgress.value * 100)}%`,
  }));

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent>
      <Animated.View
        entering={FadeIn.duration(180)}
        exiting={FadeOut.duration(160)}
        style={styles.root}
      >
        <LinearGradient
          colors={
            isDark
              ? ['rgba(9, 9, 11, 0.96)', 'rgba(18, 18, 22, 0.98)', 'rgba(9, 9, 11, 0.96)']
              : ['rgba(247, 247, 248, 0.96)', 'rgba(255, 255, 255, 0.98)', 'rgba(244, 244, 245, 0.96)']
          }
          style={styles.fill}
        >
          <View
            style={[
              styles.card,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <Animated.View
              style={[
                styles.avatarRing,
                { borderColor: colors.accentBorder, backgroundColor: colors.accentMuted },
                pulseStyle,
              ]}
            >
              <UserAvatar
                avatarUrl={avatarUrl}
                fullName={fullName}
                size={66}
                borderWidth={2}
                borderColor={colors.accent}
              />
            </Animated.View>

            <Text style={[styles.eyebrow, { color: colors.textMuted }]}>SWITCHING WORKSPACE</Text>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              Opening {to.label}
            </Text>

            <View style={styles.transferRow}>
              <View
                style={[
                  styles.roleBox,
                  { backgroundColor: colors.bgInput, borderColor: colors.border },
                ]}
              >
                <Ionicons name={from.icon} size={16} color={colors.textSecondary} />
                <Text style={[styles.roleText, { color: colors.textSecondary }]} numberOfLines={1}>
                  {from.label}
                </Text>
              </View>

              <Animated.View style={arrowStyle}>
                <Ionicons name="arrow-forward" size={18} color={colors.accent} />
              </Animated.View>

              <View
                style={[
                  styles.roleBox,
                  { backgroundColor: colors.accentMuted, borderColor: colors.accent },
                ]}
              >
                <Ionicons name={to.icon} size={16} color={colors.accent} />
                <Text style={[styles.roleText, { color: colors.accent }]} numberOfLines={1}>
                  {to.label}
                </Text>
              </View>
            </View>

            <View style={[styles.progressTrack, { backgroundColor: colors.bgInput }]}>
              <Animated.View
                style={[styles.progressFill, { backgroundColor: colors.accent }, barStyle]}
              />
            </View>

            <Text style={[styles.caption, { color: colors.textSecondary }]}>
              Loading your {to.label} workspace data...
            </Text>
          </View>
        </LinearGradient>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: RovantaSpacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 330,
    borderRadius: RovantaRadius.xl,
    borderWidth: 1,
    padding: RovantaSpacing.lg,
    alignItems: 'center',
  },
  avatarRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: 3,
  },
  title: {
    ...RovantaTypography.title,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: RovantaSpacing.md,
  },
  transferRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: RovantaSpacing.md,
  },
  roleBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: RovantaRadius.md,
    borderWidth: 1.2,
  },
  roleText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: RovantaRadius.pill,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressFill: {
    height: '100%',
    borderRadius: RovantaRadius.pill,
  },
  caption: {
    fontSize: 12,
    textAlign: 'center',
  },
});

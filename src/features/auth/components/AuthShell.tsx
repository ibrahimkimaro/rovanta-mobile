import React from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ThemeToggleButton } from '@/components/ui/ThemeToggleButton';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

const rovantaLogo = require('../../../../assets/images/rovanta-logo.png');

interface AuthShellProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  compact?: boolean;
  noScroll?: boolean;
  error?: string | null;
  info?: string | null;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  showBack = false,
  compact = false,
  noScroll = false,
  error,
  info,
  children,
  footer,
}: AuthShellProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  const innerContent = (
    <>
      <View style={[styles.topRow, compact && styles.topRowCompact]}>
        {showBack ? (
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backButton,
              { backgroundColor: colors.bgElevated, borderColor: colors.border },
            ]}
            hitSlop={10}
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={19} color={colors.textPrimary} />
          </Pressable>
        ) : (
          <View style={styles.brandRow}>
            <Image source={rovantaLogo} style={styles.logo} resizeMode="contain" />
            <View>
              <Text style={[styles.brandTitle, { color: colors.textPrimary }]}>MyRydeLink</Text>
              <Text style={[styles.brandSub, { color: colors.accent }]}>DRIVE · RIDE · RENT</Text>
            </View>
          </View>
        )}
        <ThemeToggleButton />
      </View>

      <Animated.View
        entering={FadeInDown.duration(340)}
        style={compact ? styles.headingCompact : styles.headingBlock}
      >
        <Text
          style={[
            styles.title,
            compact && styles.titleCompact,
            { color: colors.textPrimary },
          ]}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[
              styles.subtitle,
              compact && styles.subtitleCompact,
              { color: colors.textSecondary },
            ]}
          >
            {subtitle}
          </Text>
        ) : null}
      </Animated.View>

      {error ? (
        <Animated.View
          entering={FadeInDown.duration(200)}
          style={[
            styles.banner,
            compact && styles.bannerCompact,
            { backgroundColor: colors.dangerMuted, borderColor: colors.danger },
          ]}
        >
          <Ionicons name="alert-circle" size={16} color={colors.danger} />
          <Text style={[styles.bannerText, { color: colors.dangerText }]}>{error}</Text>
        </Animated.View>
      ) : null}

      {info ? (
        <Animated.View
          entering={FadeInDown.duration(200)}
          style={[
            styles.banner,
            compact && styles.bannerCompact,
            { backgroundColor: colors.successMuted, borderColor: colors.success },
          ]}
        >
          <Ionicons name="checkmark-circle" size={16} color={colors.success} />
          <Text style={[styles.bannerText, { color: colors.successText }]}>{info}</Text>
        </Animated.View>
      ) : null}

      <Animated.View
        entering={FadeInDown.delay(60).duration(360)}
        style={[
          styles.card,
          compact && styles.cardCompact,
          { backgroundColor: colors.bgCard, borderColor: colors.border },
        ]}
      >
        {children}
      </Animated.View>

      {footer ? <View style={compact ? styles.footerCompact : styles.footer}>{footer}</View> : null}
    </>
  );

  return (
    <LinearGradient colors={[...colors.gradientHero]} style={styles.root}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          {noScroll ? (
            <View style={styles.fixedContent}>{innerContent}</View>
          ) : (
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {innerContent}
            </ScrollView>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  flex: { flex: 1 },
  fixedContent: {
    flex: 1,
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.xs,
    paddingBottom: RovantaSpacing.sm,
    justifyContent: 'space-between',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: RovantaSpacing.sm,
    paddingBottom: RovantaSpacing.xl,
    justifyContent: 'center',
  },
  topRow: {
    marginBottom: RovantaSpacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topRowCompact: {
    marginBottom: 8,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 11,
  },
  brandTitle: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  brandSub: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: 1,
  },
  headingBlock: {
    marginBottom: RovantaSpacing.lg,
  },
  headingCompact: {
    marginBottom: 10,
  },
  title: {
    ...RovantaTypography.hero,
    fontSize: 27,
    marginBottom: 4,
  },
  titleCompact: {
    fontSize: 23,
    lineHeight: 28,
    marginBottom: 2,
  },
  subtitle: {
    ...RovantaTypography.body,
  },
  subtitleCompact: {
    fontSize: 13,
    lineHeight: 18,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: RovantaRadius.md,
    padding: 11,
    marginBottom: RovantaSpacing.md,
  },
  bannerCompact: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  bannerText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: RovantaSpacing.lg,
  },
  cardCompact: {
    padding: 18,
    gap: 5,
  },
  footer: {
    marginTop: RovantaSpacing.lg,
    alignItems: 'center',
  },
  footerCompact: {
    marginTop: 10,
    alignItems: 'center',
  },
});

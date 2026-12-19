import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface SettingsPageShellProps {
  title: string;
  subtitle?: string;
  error?: string | null;
  success?: string | null;
  children: React.ReactNode;
}

export function SettingsPageShell({
  title,
  subtitle,
  error,
  success,
  children,
}: SettingsPageShellProps): React.ReactElement {
  const { colors } = useRovantaTheme();

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.borderSubtle }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={[
            styles.backBtn,
            { backgroundColor: colors.bgElevated, borderColor: colors.border },
          ]}
        >
          <Ionicons name="arrow-back" size={19} color={colors.textPrimary} />
        </Pressable>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.textPrimary }]} numberOfLines={1}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {error ? (
            <View
              style={[
                styles.banner,
                { backgroundColor: colors.dangerMuted, borderColor: colors.danger },
              ]}
            >
              <Ionicons name="alert-circle" size={16} color={colors.danger} />
              <Text style={[styles.bannerText, { color: colors.dangerText }]}>{error}</Text>
            </View>
          ) : null}

          {success ? (
            <View
              style={[
                styles.banner,
                { backgroundColor: colors.successMuted, borderColor: colors.success },
              ]}
            >
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={[styles.bannerText, { color: colors.successText }]}>{success}</Text>
            </View>
          ) : null}

          {children}
        </ScrollView>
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
    gap: 12,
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
  title: { ...RovantaTypography.title, fontSize: 19 },
  subtitle: { ...RovantaTypography.caption, marginTop: 1 },
  content: {
    padding: RovantaSpacing.lg,
    paddingBottom: 40,
    gap: RovantaSpacing.md,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
  },
  bannerText: { fontSize: 12.5, fontWeight: '600', flex: 1 },
});

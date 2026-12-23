import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaSpacing, RovantaTypography } from '@/config/theme';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { useLogin } from '@/features/auth/hooks/useLogin';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

export default function LoginScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const {
    email,
    setEmail,
    password,
    setPassword,
    rememberMe,
    setRememberMe,
    fieldErrors,
    formError,
    isPending,
    canQuickUnlock,
    biometricLabel,
    handleSubmit,
    handleBiometricUnlock,
  } = useLogin();

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your MyRydeLink account."
      noScroll
      error={formError}
      footer={
        <View style={styles.footerRow}>
          <Text style={[styles.footerMuted, { color: colors.textSecondary }]}>
            New to MyRydeLink?{' '}
          </Text>
          <Link href="/(auth)/register" asChild>
            <Pressable hitSlop={8}>
              <Text style={[styles.footerAccent, { color: colors.accent }]}>Create Account</Text>
            </Pressable>
          </Link>
        </View>
      }
    >
      <FormInput
        label="Email Address"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        icon="mail-outline"
        keyboardType="email-address"
        autoComplete="email"
        error={fieldErrors.email}
        editable={!isPending}
      />

      <FormInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Enter your password"
        icon="lock-closed-outline"
        secureTextEntry
        autoComplete="password"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        error={fieldErrors.password}
        editable={!isPending}
      />

      <View style={styles.optionsRow}>
        <Pressable
          onPress={() => setRememberMe((prev) => !prev)}
          style={styles.rememberRow}
          disabled={isPending}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: rememberMe }}
        >
          <Ionicons
            name={rememberMe ? 'checkbox' : 'square-outline'}
            size={19}
            color={rememberMe ? colors.accent : colors.textMuted}
          />
          <Text style={[styles.rememberText, { color: colors.textSecondary }]}>
            Keep me signed in
          </Text>
        </Pressable>

        <Link href="/(auth)/forgot-password" asChild>
          <Pressable hitSlop={8}>
            <Text style={[styles.forgotText, { color: colors.accent }]}>Forgot password?</Text>
          </Pressable>
        </Link>
      </View>

      <BrandButton
        label="Sign In"
        icon="log-in-outline"
        onPress={handleSubmit}
        loading={isPending}
      />

      {canQuickUnlock ? (
        <BrandButton
          label={`Unlock with ${biometricLabel}`}
          icon={biometricLabel === 'Face ID' ? 'scan-outline' : 'finger-print-outline'}
          variant="outline"
          onPress={() => void handleBiometricUnlock()}
          disabled={isPending}
          style={styles.biometricBtn}
        />
      ) : null}
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: RovantaSpacing.lg,
    marginTop: 2,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  rememberText: {
    ...RovantaTypography.caption,
    fontSize: 13,
  },
  forgotText: {
    ...RovantaTypography.label,
    fontSize: 13,
  },
  biometricBtn: {
    marginTop: RovantaSpacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerMuted: {
    ...RovantaTypography.body,
    fontSize: 14,
  },
  footerAccent: {
    ...RovantaTypography.label,
    fontSize: 14,
  },
});

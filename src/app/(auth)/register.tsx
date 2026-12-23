import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaTypography } from '@/config/theme';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { RoleSelector } from '@/features/auth/components/RoleSelector';
import { useRegister } from '@/features/auth/hooks/useRegister';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

export default function RegisterScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const {
    fullName,
    setFullName,
    email,
    setEmail,
    phone,
    setPhone,
    password,
    setPassword,
    accountType,
    setAccountType,
    city,
    setCity,
    fieldErrors,
    formError,
    isPending,
    handleSubmit,
  } = useRegister();

  return (
    <AuthShell
      title="Create account"
      subtitle="Join MyRydeLink in seconds."
      showBack
      compact
      noScroll
      error={formError}
      footer={
        <View style={styles.footerRow}>
          <Text style={[styles.footerMuted, { color: colors.textSecondary }]}>
            Already have an account?{' '}
          </Text>
          <Link href="/(auth)/login" asChild>
            <Pressable hitSlop={8}>
              <Text style={[styles.footerAccent, { color: colors.accent }]}>Sign In</Text>
            </Pressable>
          </Link>
        </View>
      }
    >
      <RoleSelector value={accountType} onChange={setAccountType} disabled={isPending} />

      <FormInput
        label="Full Name"
        value={fullName}
        onChangeText={setFullName}
        placeholder="Ibrahim Kimaro"
        icon="person-outline"
        autoCapitalize="words"
        autoComplete="name"
        error={fieldErrors.fullName}
        editable={!isPending}
        compact
      />

      <FormInput
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        icon="mail-outline"
        keyboardType="email-address"
        autoComplete="email"
        error={fieldErrors.email}
        editable={!isPending}
        compact
      />

      <View style={styles.twoCol}>
        <FormInput
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          placeholder="+255 7XX..."
          icon="call-outline"
          keyboardType="phone-pad"
          autoComplete="tel"
          error={fieldErrors.phone}
          editable={!isPending}
          compact
          containerStyle={styles.colItem}
        />
        <FormInput
          label="City"
          value={city}
          onChangeText={setCity}
          placeholder="Dar es Salaam"
          icon="location-outline"
          autoCapitalize="words"
          error={fieldErrors.city}
          editable={!isPending}
          compact
          containerStyle={styles.colItem}
        />
      </View>

      <FormInput
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="Min 8 characters"
        icon="lock-closed-outline"
        secureTextEntry
        autoComplete="new-password"
        returnKeyType="done"
        onSubmitEditing={handleSubmit}
        error={fieldErrors.password}
        editable={!isPending}
        compact
      />

      <Text style={[styles.privacyNote, { color: colors.textMuted }]}>
        PDPA 2022 compliant · Encrypted & private
      </Text>

      <BrandButton
        label="Create Account"
        icon="arrow-forward"
        onPress={handleSubmit}
        loading={isPending}
        compact
      />
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  colItem: {
    flex: 1,
  },
  privacyNote: {
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: 10,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerMuted: {
    ...RovantaTypography.body,
    fontSize: 13,
  },
  footerAccent: {
    ...RovantaTypography.label,
    fontSize: 13,
  },
});

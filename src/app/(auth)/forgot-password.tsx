import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaSpacing, RovantaTypography } from '@/config/theme';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { useForgotPassword } from '@/features/auth/hooks/useForgotPassword';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

export default function ForgotPasswordScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const {
    step,
    setStep,
    email,
    setEmail,
    code,
    setCode,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    error,
    info,
    isPending,
    handleRequestCode,
    handleResetPassword,
  } = useForgotPassword();

  return (
    <AuthShell
      title={step === 'request' ? 'Reset password' : 'Set new password'}
      subtitle={
        step === 'request'
          ? 'Enter your email to receive a 6-digit reset code.'
          : 'Enter the 6-digit code and choose a new password.'
      }
      showBack
      compact={step === 'reset'}
      noScroll
      error={error}
      info={info}
    >
      <FormInput
        label="Email Address"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        icon="mail-outline"
        keyboardType="email-address"
        autoComplete="email"
        editable={!isPending && step === 'request'}
        compact={step === 'reset'}
      />

      {step === 'request' ? (
        <BrandButton
          label="Send Reset Code"
          icon="send-outline"
          onPress={handleRequestCode}
          loading={isPending}
        />
      ) : (
        <>
          <FormInput
            label="6-Digit Reset Code"
            value={code}
            onChangeText={(val) => setCode(val.replace(/\D/g, '').slice(0, 6))}
            placeholder="000000"
            icon="keypad-outline"
            keyboardType="number-pad"
            maxLength={6}
            editable={!isPending}
            compact
          />

          <FormInput
            label="New Password"
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Min 8 characters"
            icon="lock-closed-outline"
            secureTextEntry
            editable={!isPending}
            compact
          />

          <FormInput
            label="Confirm New Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repeat new password"
            icon="shield-checkmark-outline"
            secureTextEntry
            returnKeyType="done"
            onSubmitEditing={handleResetPassword}
            editable={!isPending}
            compact
          />

          <BrandButton
            label="Update Password"
            icon="checkmark-circle-outline"
            onPress={handleResetPassword}
            loading={isPending}
            compact
          />

          <Pressable
            onPress={() => setStep('request')}
            disabled={isPending}
            style={styles.changeEmailBtn}
          >
            <Text style={[styles.changeEmailText, { color: colors.textSecondary }]}>
              Use a different email
            </Text>
          </Pressable>
        </>
      )}
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  changeEmailBtn: {
    marginTop: RovantaSpacing.sm,
    alignItems: 'center',
    paddingVertical: 6,
  },
  changeEmailText: {
    ...RovantaTypography.label,
  },
});

import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { BrandButton } from '@/components/ui/BrandButton';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { useVerifyOtp } from '@/features/auth/hooks/useVerifyOtp';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

const OTP_SLOTS = [0, 1, 2, 3, 4, 5] as const;

export default function VerifyOtpScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const {
    pendingChallenge,
    code,
    handleCodeChange,
    error,
    info,
    cooldown,
    isVerifying,
    isResending,
    handleVerify,
    handleResend,
  } = useVerifyOtp();

  if (!pendingChallenge) {
    return (
      <AuthShell
        title="Session expired"
        subtitle="Please sign in or register again to request a new verification code."
        showBack
        noScroll
      >
        <BrandButton label="Back to Sign In" onPress={() => router.replace('/(auth)/login')} />
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Verify your account"
      subtitle={`Enter the 6-digit code sent to ${pendingChallenge.destination_masked}.`}
      showBack
      noScroll
      error={error}
      info={info}
    >
      <View style={styles.otpSection}>
        <View style={styles.slotsRow} pointerEvents="none">
          {OTP_SLOTS.map((slotIdx) => {
            const digit = code[slotIdx] ?? '';
            const isCurrent = slotIdx === code.length;
            return (
              <View
                key={slotIdx}
                style={[
                  styles.slot,
                  {
                    backgroundColor: digit.length > 0 ? colors.accentMuted : colors.bgInput,
                    borderColor: isCurrent
                      ? colors.accent
                      : digit.length > 0
                        ? colors.accentLight
                        : colors.border,
                  },
                ]}
              >
                <Text style={[styles.slotText, { color: colors.textPrimary }]}>{digit}</Text>
              </View>
            );
          })}
        </View>

        <TextInput
          value={code}
          onChangeText={handleCodeChange}
          keyboardType="number-pad"
          maxLength={6}
          autoFocus
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          editable={!isVerifying}
          onSubmitEditing={handleVerify}
          style={styles.hiddenInput}
          accessibilityLabel="6-digit verification code"
        />
      </View>

      <BrandButton
        label="Verify & Continue"
        icon="shield-checkmark-outline"
        onPress={handleVerify}
        loading={isVerifying}
        disabled={code.length !== 6}
      />

      <View style={styles.resendWrap}>
        <Text style={[styles.resendMuted, { color: colors.textSecondary }]}>
          Didn't receive the code?{' '}
        </Text>
        <Pressable onPress={handleResend} disabled={cooldown > 0 || isResending} hitSlop={8}>
          <Text
            style={[
              styles.resendLink,
              { color: cooldown > 0 ? colors.textMuted : colors.accent },
            ]}
          >
            {isResending
              ? 'Sending...'
              : cooldown > 0
                ? `Resend in ${cooldown}s`
                : 'Resend Code'}
          </Text>
        </Pressable>
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  otpSection: {
    position: 'relative',
    marginBottom: RovantaSpacing.lg,
  },
  slotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  slot: {
    flex: 1,
    height: 54,
    borderRadius: RovantaRadius.md,
    borderWidth: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotText: {
    fontSize: 22,
    fontWeight: '800',
  },
  hiddenInput: {
    position: 'absolute',
    inset: 0,
    opacity: 0.02,
    fontSize: 22,
  },
  resendWrap: {
    marginTop: RovantaSpacing.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resendMuted: {
    ...RovantaTypography.caption,
    fontSize: 13,
  },
  resendLink: {
    ...RovantaTypography.label,
    fontSize: 13,
  },
});

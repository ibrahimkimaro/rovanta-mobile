import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius } from '@/config/theme';
import type { BookingDetail } from '@/features/bookings/schemas/booking-detail-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface AgreementSignCardProps {
  booking: BookingDetail;
  isOwner: boolean;
  defaultLegalName: string;
  isSendingOtp: boolean;
  isSigning: boolean;
  onRequestOtp: () => void;
  onSign: (legalName: string, otpCode: string) => void;
}

export function AgreementSignCard({
  booking,
  isOwner,
  defaultLegalName,
  isSendingOtp,
  isSigning,
  onRequestOtp,
  onSign,
}: AgreementSignCardProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const [legalName, setLegalName] = useState(defaultLegalName);
  const [otpCode, setOtpCode] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);

  const mySigned = isOwner ? Boolean(booking.owner_signed_at) : Boolean(booking.renter_signed_at);
  const dualSigned = Boolean(booking.agreement_hash);

  const handleRequestOtp = () => {
    setOtpRequested(true);
    onRequestOtp();
  };

  const handleSignSubmit = () => {
    if (legalName.trim().length < 2 || otpCode.trim().length < 6) return;
    onSign(legalName.trim(), otpCode.trim());
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Ionicons name="document-text-outline" size={18} color={colors.accent} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>Digital Rental Agreement</Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: dualSigned ? colors.successMuted : colors.warningMuted },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: dualSigned ? colors.successText : colors.warning },
            ]}
          >
            {dualSigned ? 'DUAL-SIGNED' : mySigned ? '1/2 SIGNED' : 'ACTION NEEDED'}
          </Text>
        </View>
      </View>

      <View style={styles.sigRow}>
        <Text style={[styles.sigItem, { color: colors.textSecondary }]}>
          Owner: {booking.owner_signed_at ? 'Signed ✓' : 'Pending'}
        </Text>
        <Text style={[styles.sigItem, { color: colors.textSecondary }]}>
          Renter: {booking.renter_signed_at ? 'Signed ✓' : 'Pending'}
        </Text>
      </View>

      {booking.fuel_policy ? (
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          Fuel Policy: {booking.fuel_policy}
        </Text>
      ) : null}

      {booking.agreement_hash ? (
        <View style={[styles.hashBox, { backgroundColor: colors.bgInput, borderColor: colors.border }]}>
          <Ionicons name="shield-checkmark" size={15} color={colors.successText} />
          <Text style={[styles.hashText, { color: colors.textSecondary }]} numberOfLines={1}>
            SHA-256: {booking.agreement_hash}
          </Text>
        </View>
      ) : null}

      {!mySigned && booking.status !== 'CANCELLED' ? (
        <View style={styles.signForm}>
          <TextInput
            value={legalName}
            onChangeText={setLegalName}
            placeholder="Your full legal / business name"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.input,
              { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
            ]}
          />
          <View style={styles.otpRow}>
            <TextInput
              value={otpCode}
              onChangeText={setOtpCode}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="6-digit Email OTP"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                styles.otpInput,
                { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
              ]}
            />
            <Pressable
              onPress={handleRequestOtp}
              disabled={isSendingOtp}
              style={[styles.otpBtn, { borderColor: colors.border, backgroundColor: colors.bgInput }]}
            >
              <Text style={[styles.otpBtnText, { color: colors.textPrimary }]}>
                {isSendingOtp ? 'Sending...' : otpRequested ? 'Resend OTP' : 'Send OTP'}
              </Text>
            </Pressable>
          </View>
          <Pressable
            onPress={handleSignSubmit}
            disabled={isSigning || otpCode.trim().length < 6 || legalName.trim().length < 2}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: colors.accent,
                opacity: isSigning || otpCode.trim().length < 6 ? 0.5 : 1,
              },
            ]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.accentOnPrimary }]}>
              {isSigning ? 'Signing Agreement...' : 'Sign Agreement Digitally'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 10 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titleWrap: { flexDirection: 'row', alignItems: 'center', gap: 7, flex: 1 },
  title: { fontSize: 15, fontWeight: '800' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RovantaRadius.pill },
  badgeText: { fontSize: 10, fontWeight: '800' },
  sigRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  sigItem: { fontSize: 12.5, fontWeight: '600' },
  meta: { fontSize: 12 },
  hashBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  hashText: { fontSize: 11, fontWeight: '600', flex: 1 },
  signForm: { gap: 8, marginTop: 4 },
  input: { height: 42, borderRadius: 11, borderWidth: 1, paddingHorizontal: 12, fontSize: 13.5 },
  otpRow: { flexDirection: 'row', gap: 8 },
  otpInput: { flex: 1 },
  otpBtn: {
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBtnText: { fontSize: 12, fontWeight: '700' },
  primaryBtn: { height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { fontSize: 13.5, fontWeight: '800' },
});

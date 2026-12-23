import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius } from '@/config/theme';
import type {
  BookingPaymentDetail,
  PaymentEvidenceUpload,
} from '@/features/bookings/schemas/booking-detail-schemas';
import type { SubmitPaymentPayload } from '@/features/bookings/api/booking-detail-api';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { formatTzs } from '@/lib/format';

const PROVIDERS = ['M-Pesa', 'Airtel Money', 'Mixx by Yas', 'HaloPesa'] as const;

interface DirectPaymentCardProps {
  payment: BookingPaymentDetail;
  isOwner: boolean;
  defaultPhone: string;
  isUploading: boolean;
  isSubmitting: boolean;
  isConfirming: boolean;
  isRejecting: boolean;
  onUploadEvidence: (uri: string, mimeType: string, fileName: string) => Promise<PaymentEvidenceUpload>;
  onSubmitPayment: (payload: SubmitPaymentPayload) => void;
  onConfirmPayment: (submissionId?: string, amountTzs?: number) => void;
  onRejectPayment: (submissionId: string, reason: string) => void;
}

export function DirectPaymentCard({
  payment,
  isOwner,
  defaultPhone,
  isUploading,
  isSubmitting,
  isConfirming,
  isRejecting,
  onUploadEvidence,
  onSubmitPayment,
  onConfirmPayment,
  onRejectPayment,
}: DirectPaymentCardProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const [provider, setProvider] = useState<string>(payment.owner_provider ?? 'M-Pesa');
  const [payerPhone, setPayerPhone] = useState(defaultPhone);
  const [amountText, setAmountText] = useState(
    String(payment.remaining_tzs > 0 ? payment.remaining_tzs : payment.amount_due_tzs)
  );
  const [evidence, setEvidence] = useState<PaymentEvidenceUpload | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const isPaid = ['OWNER_CONFIRMED', 'VERIFIED'].includes(payment.payment_status);
  const latestPending = payment.submissions.find((s) => s.status === 'PENDING') ?? null;

  const handleCopyNumber = async () => {
    if (!payment.owner_mobile_number) return;
    try {
      await Clipboard.setStringAsync(payment.owner_mobile_number);
      Alert.alert('Copied', `Copied ${payment.owner_mobile_number}`);
    } catch {
      Alert.alert('Number', payment.owner_mobile_number);
    }
  };

  const handlePickScreenshot = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.75,
      });
      if (res.canceled || !res.assets[0]) return;
      const asset = res.assets[0];
      const uploaded = await onUploadEvidence(
        asset.uri,
        asset.mimeType ?? 'image/jpeg',
        asset.fileName ?? `payment-${Date.now()}.jpg`
      );
      setEvidence(uploaded);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not open photo library.';
      Alert.alert('Photo Picker', msg);
    }
  };

  const handleSubmit = () => {
    const digits = payerPhone.replace(/\D/g, '');
    if (digits.length < 9) {
      Alert.alert('Phone Required', 'Enter the mobile money phone number you used (min 9 digits).');
      return;
    }
    onSubmitPayment({
      mobile_money_provider: provider,
      payer_phone: payerPhone.trim(),
      amount_tzs: Number(amountText) || payment.amount_due_tzs,
      evidence_path: evidence?.evidence_path,
      evidence_filename: evidence?.evidence_filename,
      evidence_mime: evidence?.evidence_mime,
      evidence_size: evidence?.evidence_size,
    });
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <Ionicons name="wallet-outline" size={18} color={colors.accent} />
          <Text style={[styles.title, { color: colors.textPrimary }]}>Direct Payment & Receipt</Text>
        </View>
        <View
          style={[
            styles.badge,
            { backgroundColor: isPaid ? colors.successMuted : colors.warningMuted },
          ]}
        >
          <Text style={[styles.badgeText, { color: isPaid ? colors.successText : colors.warning }]}>
            {payment.payment_status.replace(/_/g, ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.summaryRow}>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          Due: <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{formatTzs(payment.amount_due_tzs)}</Text>
        </Text>
        <Text style={[styles.meta, { color: colors.textSecondary }]}>
          Paid: <Text style={{ color: colors.successText, fontWeight: '700' }}>{formatTzs(payment.amount_paid_tzs)}</Text>
        </Text>
      </View>

      {payment.receipt ? (
        <View style={[styles.receiptBox, { backgroundColor: colors.successMuted, borderColor: colors.success }]}>
          <Ionicons name="receipt-outline" size={16} color={colors.successText} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.receiptTitle, { color: colors.successText }]}>
              Official Receipt · {payment.receipt.receipt_number}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              Confirmed & saved ({formatTzs(payment.receipt.amount_paid_tzs)})
            </Text>
          </View>
        </View>
      ) : null}

      {!isOwner && !isPaid ? (
        <View style={styles.section}>
          {payment.owner_mobile_number ? (
            <Pressable
              onPress={() => void handleCopyNumber()}
              style={[styles.copyBox, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[styles.meta, { color: colors.textMuted }]}>
                  Pay directly to {payment.owner_account_name ?? 'Vehicle Owner'} ({payment.owner_provider ?? 'Mobile Money'})
                </Text>
                <Text style={[styles.phoneVal, { color: colors.textPrimary }]}>
                  {payment.owner_mobile_number}
                </Text>
              </View>
              <Ionicons name="copy-outline" size={18} color={colors.accent} />
            </Pressable>
          ) : null}

          <View style={styles.providerRow}>
            {PROVIDERS.map((p) => {
              const active = provider === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => setProvider(p)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: active ? colors.accent : colors.bgInput,
                      borderColor: active ? colors.accent : colors.border,
                    },
                  ]}
                >
                  <Text style={[styles.pillText, { color: active ? colors.accentOnPrimary : colors.textSecondary }]}>
                    {p}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <TextInput
            value={payerPhone}
            onChangeText={setPayerPhone}
            keyboardType="phone-pad"
            placeholder="Your mobile money phone number"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary }]}
          />
          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            keyboardType="numeric"
            placeholder="Amount paid (TZS)"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary }]}
          />

          <Pressable
            onPress={() => void handlePickScreenshot()}
            disabled={isUploading}
            style={[styles.uploadBtn, { borderColor: colors.border, backgroundColor: colors.bgInput }]}
          >
            <Ionicons name="cloud-upload-outline" size={16} color={colors.textPrimary} />
            <Text style={[styles.uploadText, { color: colors.textPrimary }]}>
              {isUploading
                ? 'Uploading screenshot...'
                : evidence
                ? `Attached: ${evidence.evidence_filename}`
                : 'Attach Payment Screenshot (Optional)'}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitting || isUploading}
            style={[styles.primaryBtn, { backgroundColor: colors.accent, opacity: isSubmitting ? 0.5 : 1 }]}
          >
            <Text style={[styles.primaryBtnText, { color: colors.accentOnPrimary }]}>
              {isSubmitting ? 'Submitting Proof...' : 'Submit Payment Proof to Owner'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {isOwner && !isPaid ? (
        <View style={styles.section}>
          {latestPending ? (
            <View style={[styles.pendingBox, { backgroundColor: colors.bgInput, borderColor: colors.border }]}>
              <Text style={[styles.pendingTitle, { color: colors.textPrimary }]}>
                Renter Submitted {formatTzs(latestPending.amount_tzs)} via {latestPending.mobile_money_provider ?? 'Mobile Money'}
              </Text>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>
                From phone: {latestPending.payer_phone ?? '—'}
                {latestPending.evidence_filename ? ` · Proof: ${latestPending.evidence_filename}` : ''}
              </Text>
              <View style={styles.actionRow}>
                <Pressable
                  onPress={() => onConfirmPayment(latestPending.id, latestPending.amount_tzs)}
                  disabled={isConfirming}
                  style={[styles.actionBtn, { backgroundColor: colors.success }]}
                >
                  <Text style={[styles.actionBtnText, { color: '#FFFFFF' }]}>
                    {isConfirming ? 'Confirming...' : 'Confirm Received'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    onRejectPayment(
                      latestPending.id,
                      rejectReason.trim() || 'Payment not found on statement — please resubmit.'
                    )
                  }
                  disabled={isRejecting}
                  style={[styles.actionBtn, { backgroundColor: colors.dangerMuted, borderWidth: 1, borderColor: colors.danger }]}
                >
                  <Text style={[styles.actionBtnText, { color: colors.dangerText }]}>Reject</Text>
                </Pressable>
              </View>
              <TextInput
                value={rejectReason}
                onChangeText={setRejectReason}
                placeholder="Optional rejection reason..."
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { backgroundColor: colors.bgCard, borderColor: colors.border, color: colors.textPrimary }]}
              />
            </View>
          ) : (
            <Pressable
              onPress={() => onConfirmPayment(undefined, payment.amount_due_tzs)}
              disabled={isConfirming}
              style={[styles.primaryBtn, { backgroundColor: colors.success }]}
            >
              <Text style={[styles.primaryBtnText, { color: '#FFFFFF' }]}>
                {isConfirming ? 'Confirming...' : 'Confirm Cash / Direct Payment Received'}
              </Text>
            </Pressable>
          )}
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
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  meta: { fontSize: 12 },
  receiptBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  receiptTitle: { fontSize: 13, fontWeight: '800' },
  section: { gap: 8, marginTop: 2 },
  copyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  phoneVal: { fontSize: 16, fontWeight: '800', marginTop: 2 },
  providerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: RovantaRadius.pill, borderWidth: 1 },
  pillText: { fontSize: 11.5, fontWeight: '700' },
  input: { height: 42, borderRadius: 11, borderWidth: 1, paddingHorizontal: 12, fontSize: 13.5 },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
  },
  uploadText: { fontSize: 12, fontWeight: '700' },
  primaryBtn: { height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  primaryBtnText: { fontSize: 13.5, fontWeight: '800' },
  pendingBox: { borderRadius: 12, borderWidth: 1, padding: 12, gap: 8 },
  pendingTitle: { fontSize: 13, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 8 },
  actionBtn: { flex: 1, height: 40, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actionBtnText: { fontSize: 12.5, fontWeight: '800' },
});

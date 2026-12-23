import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import { AgreementSignCard } from '@/features/bookings/components/AgreementSignCard';
import { DirectPaymentCard } from '@/features/bookings/components/DirectPaymentCard';
import { HandoverAndReviewCard } from '@/features/bookings/components/HandoverAndReviewCard';
import { useBookingDetail } from '@/features/bookings/hooks/useBookingDetail';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { formatTzs } from '@/lib/format';
import { useAuthStore } from '@/store/auth-store';

export default function BookingDetailScreen(): React.ReactElement {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useRovantaTheme();
  const user = useAuthStore((s) => s.user);
  const bookingId = String(id ?? '');

  const {
    booking,
    payment,
    isLoading,
    isRefreshing,
    refresh,
    statusMutation,
    otpMutation,
    signMutation,
    uploadEvidenceMutation,
    submitPaymentMutation,
    confirmPaymentMutation,
    rejectPaymentMutation,
    reviewMutation,
  } = useBookingDetail(bookingId);

  const isOwner = Boolean(booking && (booking.role === 'owner' || booking.owner_id === user?.id));

  const steps = [
    { label: 'Requested', done: true },
    {
      label: 'Approved',
      done: Boolean(
        booking && ['OWNER_APPROVED', 'READY_FOR_HANDOVER', 'ACTIVE', 'COMPLETED'].includes(booking.status)
      ),
    },
    { label: 'Signed', done: Boolean(booking?.agreement_hash) },
    {
      label: 'Paid',
      done: Boolean(
        payment && ['OWNER_CONFIRMED', 'VERIFIED'].includes(payment.payment_status)
      ),
    },
    {
      label: 'Active',
      done: Boolean(booking && ['ACTIVE', 'COMPLETED'].includes(booking.status)),
    },
  ];

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.topTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            {booking?.booking_ref ?? 'Booking Details'}
          </Text>
          <Text style={[styles.topSub, { color: colors.textSecondary }]} numberOfLines={1}>
            {booking?.vehicle_title ?? 'Loading trip...'}
          </Text>
        </View>
        {booking ? (
          <View style={[styles.statusPill, { backgroundColor: colors.accentMuted }]}>
            <Text style={[styles.statusText, { color: colors.accent }]}>
              {booking.status.replace(/_/g, ' ')}
            </Text>
          </View>
        ) : null}
      </View>

      {isLoading || !booking ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.accent} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={() => void refresh()} tintColor={colors.accent} />
          }
        >
          {/* 5-Step Lifecycle Progress */}
          <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <View style={styles.stepsRow}>
              {steps.map((s, idx) => (
                <View key={s.label} style={styles.stepItem}>
                  <View
                    style={[
                      styles.stepDot,
                      {
                        backgroundColor: s.done ? colors.success : colors.bgInput,
                        borderColor: s.done ? colors.success : colors.border,
                      },
                    ]}
                  >
                    <Text style={{ fontSize: 10, fontWeight: '800', color: s.done ? '#FFF' : colors.textMuted }}>
                      {s.done ? '✓' : String(idx + 1)}
                    </Text>
                  </View>
                  <Text style={[styles.stepLabel, { color: s.done ? colors.textPrimary : colors.textMuted }]}>
                    {s.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Trip Summary + Owner Approve / Decline */}
          <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <Text style={[styles.vehicleTitle, { color: colors.textPrimary }]}>
              {booking.vehicle_title ?? 'Vehicle Rental'}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {isOwner ? `Renter: ${booking.renter_name ?? 'Customer'}` : `Owner: ${booking.owner_name ?? 'Host'}`}
              {booking.vehicle_plate ? ` · ${booking.vehicle_plate}` : ''}
            </Text>
            <Text style={[styles.meta, { color: colors.textSecondary }]}>
              {booking.start_date} → {booking.end_date} · {booking.pickup_city} → {booking.dropoff_city}
            </Text>
            {booking.pricing_mode && booking.pricing_mode !== 'daily' ? (
              <Text style={[styles.meta, { color: colors.accent, fontWeight: '700' }]}>
                {booking.pricing_mode === 'hourly'
                  ? `Hourly Rental (${booking.estimated_hours ?? 1} hrs)`
                  : `Per-KM / Moving (${booking.estimated_km ?? 0} km)`}
              </Text>
            ) : null}
            <View style={[styles.totalRow, { borderTopColor: colors.border }]}>
              <Text style={[styles.meta, { color: colors.textSecondary }]}>Total Settlement (incl. Deposit)</Text>
              <Text style={[styles.totalVal, { color: colors.textPrimary }]}>
                {formatTzs(booking.total_amount_tzs)}
              </Text>
            </View>

            {isOwner && booking.status === 'REQUESTED' ? (
              <View style={styles.actionsRow}>
                <Pressable
                  onPress={() => statusMutation.mutate({ status: 'OWNER_APPROVED' })}
                  disabled={statusMutation.isPending}
                  style={[styles.actionBtn, { backgroundColor: colors.success }]}
                >
                  <Text style={[styles.actionText, { color: '#FFFFFF' }]}>
                    {statusMutation.isPending ? 'Saving...' : 'Approve Request'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => statusMutation.mutate({ status: 'CANCELLED' })}
                  disabled={statusMutation.isPending}
                  style={[
                    styles.actionBtn,
                    { backgroundColor: colors.dangerMuted, borderWidth: 1, borderColor: colors.danger },
                  ]}
                >
                  <Text style={[styles.actionText, { color: colors.dangerText }]}>Decline</Text>
                </Pressable>
              </View>
            ) : null}
          </View>

          {/* Digital Agreement & Email OTP Signing */}
          <AgreementSignCard
            booking={booking}
            isOwner={isOwner}
            defaultLegalName={user?.business_name ?? user?.full_name ?? ''}
            isSendingOtp={otpMutation.isPending}
            isSigning={signMutation.isPending}
            onRequestOtp={() => otpMutation.mutate()}
            onSign={(legalName, otpCode) => signMutation.mutate({ legalName, otpCode })}
          />

          {/* Direct Payment Proof & Owner Confirmation */}
          {payment ? (
            <DirectPaymentCard
              payment={payment}
              isOwner={isOwner}
              defaultPhone={user?.phone ?? ''}
              isUploading={uploadEvidenceMutation.isPending}
              isSubmitting={submitPaymentMutation.isPending}
              isConfirming={confirmPaymentMutation.isPending}
              isRejecting={rejectPaymentMutation.isPending}
              onUploadEvidence={(uri, mimeType, fileName) =>
                uploadEvidenceMutation.mutateAsync({ uri, mimeType, fileName })
              }
              onSubmitPayment={(payload) => submitPaymentMutation.mutate(payload)}
              onConfirmPayment={(submissionId, amountTzs) =>
                confirmPaymentMutation.mutate({ submissionId, amountTzs })
              }
              onRejectPayment={(submissionId, reason) =>
                rejectPaymentMutation.mutate({ submissionId, reason })
              }
            />
          ) : null}

          {/* Handover PIN, Complete Return & Review */}
          <HandoverAndReviewCard
            booking={booking}
            isOwner={isOwner}
            isBusy={statusMutation.isPending}
            isSubmittingReview={reviewMutation.isPending}
            onActivateWithPin={(pin) => statusMutation.mutate({ status: 'ACTIVE', pin })}
            onCompleteReturn={() => statusMutation.mutate({ status: 'COMPLETED' })}
            onSubmitReview={(rating, reviewText) => reviewMutation.mutate({ rating, reviewText })}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: RovantaSpacing.md,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: { padding: 4 },
  topTitle: { fontSize: 15, fontWeight: '800' },
  topSub: { fontSize: 12 },
  statusPill: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: RovantaRadius.pill },
  statusText: { fontSize: 10, fontWeight: '800' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  content: { padding: RovantaSpacing.lg, gap: 14, paddingBottom: 48 },
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 8 },
  stepsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stepItem: { alignItems: 'center', gap: 4, flex: 1 },
  stepDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: { fontSize: 10, fontWeight: '700' },
  vehicleTitle: { fontSize: 16.5, fontWeight: '800' },
  meta: { fontSize: 12.5 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 4,
  },
  totalVal: { fontSize: 17, fontWeight: '900' },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  actionBtn: { flex: 1, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 13, fontWeight: '800' },
});

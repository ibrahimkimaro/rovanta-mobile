import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius } from '@/config/theme';
import type { BookingDetail } from '@/features/bookings/schemas/booking-detail-schemas';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface HandoverAndReviewCardProps {
  booking: BookingDetail;
  isOwner: boolean;
  isBusy: boolean;
  isSubmittingReview: boolean;
  onActivateWithPin: (pin: string) => void;
  onCompleteReturn: () => void;
  onSubmitReview: (rating: number, reviewText: string) => void;
}

export function HandoverAndReviewCard({
  booking,
  isOwner,
  isBusy,
  isSubmittingReview,
  onActivateWithPin,
  onCompleteReturn,
  onSubmitReview,
}: HandoverAndReviewCardProps): React.ReactElement | null {
  const { colors } = useRovantaTheme();
  const [pinInput, setPinInput] = useState('');
  const [stars, setStars] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const showPinForRenter =
    !isOwner &&
    Boolean(booking.handover_pin) &&
    ['OWNER_APPROVED', 'READY_FOR_HANDOVER'].includes(booking.status);

  const showPinInputForOwner =
    isOwner && ['OWNER_APPROVED', 'READY_FOR_HANDOVER'].includes(booking.status);

  const showCompleteForOwner = isOwner && booking.status === 'ACTIVE';
  const showReviewForRenter = !isOwner && booking.status === 'COMPLETED' && !booking.rating;

  if (!showPinForRenter && !showPinInputForOwner && !showCompleteForOwner && !showReviewForRenter) {
    return null;
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
      <View style={styles.titleWrap}>
        <Ionicons name="key-outline" size={18} color={colors.accent} />
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          {showReviewForRenter ? 'Rate Your Trip' : 'Vehicle Handover & Return'}
        </Text>
      </View>

      {showPinForRenter && booking.handover_pin ? (
        <Pressable
          onPress={async () => {
            try {
              await Clipboard.setStringAsync(booking.handover_pin ?? '');
              Alert.alert('Copied', 'Handover PIN copied.');
            } catch {
              Alert.alert('Handover PIN', booking.handover_pin ?? '');
            }
          }}
          style={[styles.pinBox, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
        >
          <View>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              Share this 6-digit Handover PIN with owner at pickup:
            </Text>
            <Text style={[styles.pinBig, { color: colors.textPrimary }]}>{booking.handover_pin}</Text>
          </View>
          <Ionicons name="copy-outline" size={20} color={colors.accent} />
        </Pressable>
      ) : null}

      {showPinInputForOwner ? (
        <View style={styles.section}>
          <Text style={[styles.meta, { color: colors.textSecondary }]}>
            Enter the renter&apos;s 6-digit Handover PIN at pickup to start the rental:
          </Text>
          <View style={styles.row}>
            <TextInput
              value={pinInput}
              onChangeText={setPinInput}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="6-digit PIN"
              placeholderTextColor={colors.textMuted}
              style={[
                styles.input,
                { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
              ]}
            />
            <Pressable
              onPress={() => onActivateWithPin(pinInput.trim())}
              disabled={isBusy || pinInput.trim().length < 6}
              style={[
                styles.pinBtn,
                { backgroundColor: colors.accent, opacity: isBusy || pinInput.trim().length < 6 ? 0.5 : 1 },
              ]}
            >
              <Text style={[styles.btnText, { color: colors.accentOnPrimary }]}>
                {isBusy ? 'Starting...' : 'Start Trip'}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {showCompleteForOwner ? (
        <Pressable
          onPress={onCompleteReturn}
          disabled={isBusy}
          style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
        >
          <Text style={[styles.btnText, { color: colors.accentOnPrimary }]}>
            {isBusy ? 'Completing...' : 'Complete Vehicle Return'}
          </Text>
        </Pressable>
      ) : null}

      {showReviewForRenter ? (
        <View style={styles.section}>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setStars(n)}>
                <Ionicons
                  name={n <= stars ? 'star' : 'star-outline'}
                  size={28}
                  color={n <= stars ? '#F59E0B' : colors.textMuted}
                />
              </Pressable>
            ))}
          </View>
          <TextInput
            value={reviewText}
            onChangeText={setReviewText}
            multiline
            placeholder="Share your experience with this vehicle and host..."
            placeholderTextColor={colors.textMuted}
            style={[
              styles.textarea,
              { backgroundColor: colors.bgInput, borderColor: colors.border, color: colors.textPrimary },
            ]}
          />
          <Pressable
            onPress={() => onSubmitReview(stars, reviewText)}
            disabled={isSubmittingReview}
            style={[styles.primaryBtn, { backgroundColor: colors.accent }]}
          >
            <Text style={[styles.btnText, { color: colors.accentOnPrimary }]}>
              {isSubmittingReview ? 'Submitting...' : 'Submit Verified Review'}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 10 },
  titleWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  title: { fontSize: 15, fontWeight: '800' },
  meta: { fontSize: 12 },
  pinBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  pinBig: { fontSize: 22, fontWeight: '900', letterSpacing: 4, marginTop: 4 },
  section: { gap: 8 },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 42, borderRadius: 11, borderWidth: 1, paddingHorizontal: 12, fontSize: 14 },
  pinBtn: { height: 42, paddingHorizontal: 16, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  primaryBtn: { height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontSize: 13.5, fontWeight: '800' },
  starsRow: { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  textarea: {
    minHeight: 74,
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    fontSize: 13,
    textAlignVertical: 'top',
  },
});

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { VehicleImage } from '@/components/ui/VehicleImage';
import { RovantaRadius, RovantaTypography } from '@/config/theme';
import {
  DURATION_PRESETS,
  MOBILE_MONEY_PROVIDERS,
  useVehicleBooking,
} from '@/features/renter/hooks/useVehicleBooking';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { formatTzs } from '@/lib/format';

export default function VehicleDetailScreen(): React.ReactElement {
  const params = useLocalSearchParams<{ vehicleId?: string }>();
  const vehicleId = typeof params.vehicleId === 'string' ? params.vehicleId : undefined;
  const { colors } = useRovantaTheme();
  const b = useVehicleBooking(vehicleId);

  if (!b.vehicle) {
    return (
      <SettingsPageShell title="Vehicle Details">
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>Vehicle unavailable</Text>
          <BrandButton label="Back to Explore" onPress={() => router.back()} compact />
        </View>
      </SettingsPageShell>
    );
  }

  const v = b.vehicle;
  const title = v.title || [v.year, v.make, v.model].filter(Boolean).join(' ') || 'Vehicle';
  const canSelfDrive = v.rental_mode !== 'chauffeur';
  const canChauffeur = v.rental_mode !== 'self_drive';

  return (
    <SettingsPageShell
      title={title}
      subtitle={`${v.city ?? 'Tanzania'} · ${formatTzs(v.daily_rate_tzs)}/day`}
      error={b.error}
    >
      {/* Hero Vehicle Photo */}
      <VehicleImage imageUrl={v.image_url} galleryUrls={v.gallery_urls} height={210} borderRadius={16} />

      {/* Specs & Verification Card */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
          {v.is_verified ? (
            <View style={[styles.verifiedBadge, { backgroundColor: colors.successMuted }]}>
              <Ionicons name="shield-checkmark" size={13} color={colors.success} />
              <Text style={[styles.verifiedText, { color: colors.successText }]}>Verified</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.specsRow}>
          <View style={[styles.specPill, { backgroundColor: colors.bgInput }]}>
            <Ionicons name="cog-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.specText, { color: colors.textPrimary }]}>
              {v.transmission ?? 'Automatic'}
            </Text>
          </View>
          <View style={[styles.specPill, { backgroundColor: colors.bgInput }]}>
            <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.specText, { color: colors.textPrimary }]}>
              {v.seats ?? 5} seats
            </Text>
          </View>
          <View style={[styles.specPill, { backgroundColor: colors.bgInput }]}>
            <Ionicons name="flame-outline" size={14} color={colors.textSecondary} />
            <Text style={[styles.specText, { color: colors.textPrimary }]}>
              {v.fuel_type ?? 'Petrol'}
            </Text>
          </View>
        </View>

        {v.description_en ? (
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{v.description_en}</Text>
        ) : null}
      </View>

      {/* Booking Configuration Card */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Trip Duration</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {DURATION_PRESETS.map((days) => {
            const active = b.daysPreset === days;
            return (
              <Pressable
                key={days}
                onPress={() => b.selectDuration(days)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.accent : colors.bgInput,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? colors.accentOnPrimary : colors.textPrimary }]}>
                  {days} {days === 1 ? 'Day' : 'Days'}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.twoCol}>
          <FormInput
            label="Pickup Date"
            value={b.startDate}
            onChangeText={b.setStartDate}
            placeholder="YYYY-MM-DD"
            icon="calendar-outline"
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="Return Date"
            value={b.endDate}
            onChangeText={b.setEndDate}
            placeholder="YYYY-MM-DD"
            icon="calendar-outline"
            compact
            containerStyle={styles.flex}
          />
        </View>

        <View style={styles.twoCol}>
          <FormInput
            label="Pickup City"
            value={b.pickupCity}
            onChangeText={b.setPickupCity}
            icon="location-outline"
            autoCapitalize="words"
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="Dropoff City"
            value={b.dropoffCity}
            onChangeText={b.setDropoffCity}
            icon="flag-outline"
            autoCapitalize="words"
            compact
            containerStyle={styles.flex}
          />
        </View>

        {canSelfDrive && canChauffeur ? (
          <>
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Drive Option</Text>
            <View style={styles.twoCol}>
              {(['self_drive', 'chauffeur'] as const).map((mode) => {
                const active = b.rentalMode === mode;
                return (
                  <Pressable
                    key={mode}
                    onPress={() => b.setRentalMode(mode)}
                    style={[
                      styles.optionChip,
                      {
                        backgroundColor: active ? colors.accent : colors.bgInput,
                        borderColor: active ? colors.accent : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.chipText, { color: active ? colors.accentOnPrimary : colors.textPrimary }]}>
                      {mode === 'self_drive' ? 'Self-Drive' : 'With Pro Driver'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Payment Channel</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {MOBILE_MONEY_PROVIDERS.map((p) => {
            const active = b.provider === p;
            return (
              <Pressable
                key={p}
                onPress={() => b.setProvider(p)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: active ? colors.accent : colors.bgInput,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text style={[styles.chipText, { color: active ? colors.accentOnPrimary : colors.textPrimary }]}>
                  {p}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Transparent Upfront Price Summary */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Price Breakdown</Text>
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>
            {formatTzs(v.daily_rate_tzs)} × {b.rentalDays} {b.rentalDays === 1 ? 'day' : 'days'}
          </Text>
          <Text style={[styles.priceVal, { color: colors.textPrimary }]}>
            {formatTzs(b.baseAmountTzs)}
          </Text>
        </View>
        <View style={styles.priceRow}>
          <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>
            Refundable Security Deposit
          </Text>
          <Text style={[styles.priceVal, { color: colors.textPrimary }]}>
            {formatTzs(b.depositTzs)}
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
        <View style={styles.priceRow}>
          <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>Estimated Total</Text>
          <Text style={[styles.totalVal, { color: colors.textPrimary }]}>
            {formatTzs(b.totalAmountTzs)}
          </Text>
        </View>

        <BrandButton
          label="Request Booking"
          icon="checkmark-circle-outline"
          onPress={b.handleBook}
          loading={b.isBooking}
          compact
        />
      </View>
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  title: { fontSize: 16.5, fontWeight: '800', flex: 1 },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RovantaRadius.pill,
  },
  verifiedText: { fontSize: 11, fontWeight: '700' },
  specsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  specPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  specText: { fontSize: 12, fontWeight: '600' },
  desc: { ...RovantaTypography.caption, lineHeight: 19 },
  sectionTitle: { fontSize: 14, fontWeight: '800' },
  fieldLabel: { fontSize: 12, fontWeight: '600' },
  chipsRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RovantaRadius.pill,
    borderWidth: 1,
  },
  optionChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  twoCol: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  priceLabel: { fontSize: 12.5 },
  priceVal: { fontSize: 13, fontWeight: '700' },
  divider: { height: 1 },
  totalLabel: { fontSize: 14.5, fontWeight: '800' },
  totalVal: { fontSize: 16, fontWeight: '800' },
});

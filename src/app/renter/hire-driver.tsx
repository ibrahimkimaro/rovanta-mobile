import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { UserAvatar } from '@/components/ui/UserAvatar';
import { RovantaRadius, RovantaSpacing } from '@/config/theme';
import {
  DRIVER_SERVICE_TYPES,
  useHireDriver,
  type WizardStep,
} from '@/features/renter/hooks/useHireDriver';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import type { TranslationKey } from '@/i18n/messages/en';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';

const STEPS: readonly { num: WizardStep; labelKey: TranslationKey }[] = [
  { num: 1, labelKey: 'hire_step_trip' },
  { num: 2, labelKey: 'hire_step_vehicle' },
  { num: 3, labelKey: 'hire_step_driver' },
  { num: 4, labelKey: 'hire_step_review' },
];

export default function HireDriverScreen(): React.ReactElement {
  const params = useLocalSearchParams<{
    driverId?: string;
    driverName?: string;
    driverAvatar?: string;
    driverCity?: string;
    driverRating?: string;
    driverRateTzs?: string;
    pickupAddress?: string;
    pickupCity?: string;
    destAddress?: string;
    destCity?: string;
    distanceKm?: string;
    durationMin?: string;
  }>();
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const h = useHireDriver({
    driverId: typeof params.driverId === 'string' ? params.driverId : undefined,
    driverName: typeof params.driverName === 'string' ? params.driverName : undefined,
    driverAvatar: typeof params.driverAvatar === 'string' ? params.driverAvatar : undefined,
    driverCity: typeof params.driverCity === 'string' ? params.driverCity : undefined,
    driverRating: typeof params.driverRating === 'string' ? params.driverRating : undefined,
    driverRateTzs: typeof params.driverRateTzs === 'string' ? params.driverRateTzs : undefined,
    pickupAddress: typeof params.pickupAddress === 'string' ? params.pickupAddress : undefined,
    pickupCity: typeof params.pickupCity === 'string' ? params.pickupCity : undefined,
    destAddress: typeof params.destAddress === 'string' ? params.destAddress : undefined,
    destCity: typeof params.destCity === 'string' ? params.destCity : undefined,
    distanceKm: typeof params.distanceKm === 'string' ? params.distanceKm : undefined,
    durationMin: typeof params.durationMin === 'string' ? params.durationMin : undefined,
  });

  const [serviceModalOpen, setServiceModalOpen] = useState(false);

  const selectedServiceLabel =
    DRIVER_SERVICE_TYPES.find((s) => s.value === h.bookingType)?.label ?? 'Full Day (12h)';

  return (
    <SettingsPageShell
      title={t('hire_title')}
      subtitle={`${h.step}/4 · ${t(STEPS[h.step - 1].labelKey)}`}
      error={h.error}
    >
      {/* 4-Step Progress Indicator */}
      <View style={styles.stepperRow}>
        {STEPS.map((s) => {
          const active = h.step === s.num;
          const done = h.step > s.num;
          return (
            <View key={s.num} style={styles.stepItem}>
              <View
                style={[
                  styles.stepCircle,
                  {
                    backgroundColor: active || done ? colors.accent : colors.bgCard,
                    borderColor: active || done ? colors.accent : colors.border,
                  },
                ]}
              >
                {done ? (
                  <Ionicons name="checkmark" size={13} color={colors.accentOnPrimary} />
                ) : (
                  <Text
                    style={[
                      styles.stepNum,
                      { color: active ? colors.accentOnPrimary : colors.textSecondary },
                    ]}
                  >
                    {s.num}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  { color: active ? colors.textPrimary : colors.textMuted },
                ]}
              >
                {t(s.labelKey)}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Pinned Selected Driver Account Banner (Visible Across All Steps) */}
      {h.selectedDriverSummary ? (
        <View
          style={[
            styles.pinnedDriver,
            { backgroundColor: colors.bgCard, borderColor: colors.accentBorder },
          ]}
        >
          <UserAvatar
            avatarUrl={h.selectedDriverSummary.avatarUrl}
            fullName={h.selectedDriverSummary.name}
            size={42}
          />
          <View style={styles.flex}>
            <Text style={[styles.pinnedEyebrow, { color: colors.textMuted }]}>
              {t('hire_selected_driver')}
            </Text>
            <View style={styles.pinnedNameRow}>
              <Text style={[styles.driverName, { color: colors.textPrimary }]} numberOfLines={1}>
                {h.selectedDriverSummary.name}
              </Text>
              {h.selectedDriverSummary.isVerified ? (
                <Ionicons name="shield-checkmark" size={14} color={colors.success} />
              ) : null}
            </View>
            <Text style={[styles.driverMeta, { color: colors.textSecondary }]} numberOfLines={1}>
              ★ {h.selectedDriverSummary.rating} · {h.selectedDriverSummary.city} ·{' '}
              {formatTzs(h.selectedDriverSummary.dailyRateTzs)}
            </Text>
          </View>
          {h.step !== 3 ? (
            <Pressable
              onPress={() => h.setStep(3)}
              style={[
                styles.changeBtn,
                { backgroundColor: colors.bgInput, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.changeBtnText, { color: colors.textPrimary }]}>
                {t('change')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* STEP 1: TRIP & SCHEDULE */}
      {h.step === 1 ? (
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            {t('hire_service_type')}
          </Text>
          <Pressable
            onPress={() => setServiceModalOpen(true)}
            style={[styles.dropdown, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
          >
            <Ionicons name="briefcase-outline" size={17} color={colors.textMuted} />
            <Text style={[styles.dropdownText, { color: colors.textPrimary }]}>
              {selectedServiceLabel}
            </Text>
            <Ionicons name="chevron-down" size={17} color={colors.textSecondary} />
          </Pressable>

          <FormInput
            label="Pickup Address"
            value={h.pickupAddress}
            onChangeText={h.setPickupAddress}
            placeholder="e.g. Julius Nyerere Airport"
            icon="navigate-outline"
            autoCapitalize="words"
            compact
          />
          <FormInput
            label="Destination Address"
            value={h.destAddress}
            onChangeText={h.setDestAddress}
            placeholder="e.g. Masaki Slipway"
            icon="flag-outline"
            autoCapitalize="words"
            compact
          />

          <View style={styles.twoCol}>
            <FormInput
              label="Pickup City"
              value={h.pickupCity}
              onChangeText={h.setPickupCity}
              icon="location-outline"
              autoCapitalize="words"
              compact
              containerStyle={styles.flex}
            />
            <FormInput
              label="Destination City"
              value={h.destCity}
              onChangeText={h.setDestCity}
              icon="pin-outline"
              autoCapitalize="words"
              compact
              containerStyle={styles.flex}
            />
          </View>

          <View style={styles.twoCol}>
            <FormInput
              label="Trip Date"
              value={h.bookingDate}
              onChangeText={h.setBookingDate}
              placeholder="YYYY-MM-DD"
              icon="calendar-outline"
              compact
              containerStyle={styles.flex}
            />
            <FormInput
              label="Pickup Time"
              value={h.pickupTime}
              onChangeText={h.setPickupTime}
              placeholder="09:00"
              icon="time-outline"
              compact
              containerStyle={styles.flex}
            />
          </View>

          <FormInput
            label="Duration (Hours)"
            value={h.durationHours}
            onChangeText={(v) => h.setDurationHours(v.replace(/\D/g, '').slice(0, 2))}
            icon="hourglass-outline"
            keyboardType="number-pad"
            compact
          />
          <FormInput
            label="Trip Notes (Optional)"
            value={h.instructions}
            onChangeText={h.setInstructions}
            placeholder="Special pickup or luggage notes"
            icon="document-text-outline"
            compact
          />
        </View>
      ) : null}

      {/* STEP 2: VEHICLE DETAILS */}
      {h.step === 2 ? (
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Vehicle to be Driven
          </Text>
          <View style={styles.twoCol}>
            <Pressable
              onPress={() => h.setHasOwnVehicle(true)}
              style={[
                styles.optionChip,
                {
                  backgroundColor: h.hasOwnVehicle ? colors.accent : colors.bgInput,
                  borderColor: h.hasOwnVehicle ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: h.hasOwnVehicle ? colors.accentOnPrimary : colors.textPrimary },
                ]}
              >
                My Own Vehicle
              </Text>
            </Pressable>
            <Pressable
              onPress={() => h.setHasOwnVehicle(false)}
              style={[
                styles.optionChip,
                {
                  backgroundColor: !h.hasOwnVehicle ? colors.accent : colors.bgInput,
                  borderColor: !h.hasOwnVehicle ? colors.accent : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: !h.hasOwnVehicle ? colors.accentOnPrimary : colors.textPrimary },
                ]}
              >
                Skip / Rental Car
              </Text>
            </Pressable>
          </View>

          {h.hasOwnVehicle ? (
            <>
              <View style={styles.twoCol}>
                <FormInput
                  label="Make"
                  value={h.vehicleMake}
                  onChangeText={h.setVehicleMake}
                  placeholder="Toyota"
                  icon="car-outline"
                  autoCapitalize="words"
                  compact
                  containerStyle={styles.flex}
                />
                <FormInput
                  label="Model"
                  value={h.vehicleModel}
                  onChangeText={h.setVehicleModel}
                  placeholder="Prado"
                  icon="pricetag-outline"
                  autoCapitalize="words"
                  compact
                  containerStyle={styles.flex}
                />
              </View>
              <View style={styles.twoCol}>
                <FormInput
                  label="Year"
                  value={h.vehicleYear}
                  onChangeText={(v) => h.setVehicleYear(v.replace(/\D/g, '').slice(0, 4))}
                  placeholder="2020"
                  icon="calendar-outline"
                  keyboardType="number-pad"
                  compact
                  containerStyle={styles.flex}
                />
                <FormInput
                  label="Plate Number"
                  value={h.vehiclePlate}
                  onChangeText={h.setVehiclePlate}
                  placeholder="T 412 DQX"
                  icon="card-outline"
                  autoCapitalize="characters"
                  compact
                  containerStyle={styles.flex}
                />
              </View>
              <FormInput
                label="Color"
                value={h.vehicleColor}
                onChangeText={h.setVehicleColor}
                placeholder="Silver"
                icon="color-palette-outline"
                autoCapitalize="words"
                compact
              />
              <Text style={[styles.label, { color: colors.textSecondary }]}>Transmission</Text>
              <View style={styles.twoCol}>
                {(['Automatic', 'Manual'] as const).map((tr) => {
                  const active = h.vehicleTransmission === tr;
                  return (
                    <Pressable
                      key={tr}
                      onPress={() => h.setVehicleTransmission(tr)}
                      style={[
                        styles.optionChip,
                        {
                          backgroundColor: active ? colors.accent : colors.bgInput,
                          borderColor: active ? colors.accent : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          { color: active ? colors.accentOnPrimary : colors.textPrimary },
                        ]}
                      >
                        {tr}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          ) : (
            <Text style={[styles.helperText, { color: colors.textSecondary }]}>
              You can coordinate the rental or pickup vehicle directly with your assigned driver in
              chat.
            </Text>
          )}
        </View>
      ) : null}

      {/* STEP 3: CHOOSE DRIVER */}
      {h.step === 3 ? (
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Select Your Driver
          </Text>

          <Pressable
            onPress={() => h.setSelectedDriverId(null)}
            style={[
              styles.driverOption,
              {
                backgroundColor: h.selectedDriverId === null ? colors.accentMuted : colors.bgInput,
                borderColor: h.selectedDriverId === null ? colors.accent : colors.border,
              },
            ]}
          >
            <Ionicons name="flash" size={20} color={colors.accent} />
            <View style={styles.flex}>
              <Text style={[styles.driverName, { color: colors.textPrimary }]}>
                Auto-Match Nearest Verified Driver
              </Text>
              <Text style={[styles.driverMeta, { color: colors.textSecondary }]}>
                Fastest assignment with NIDA & licence-approved driver
              </Text>
            </View>
            {h.selectedDriverId === null ? (
              <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
            ) : null}
          </Pressable>

          {h.availableDrivers.map((d) => {
            const active = h.selectedDriverId === d.id || h.selectedDriverId === d.user_id;
            return (
              <Pressable
                key={d.id}
                onPress={() => h.setSelectedDriverId(d.id)}
                style={[
                  styles.driverOption,
                  {
                    backgroundColor: active ? colors.accentMuted : colors.bgInput,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <UserAvatar avatarUrl={d.avatar_url} fullName={d.display_name} size={42} />
                <View style={styles.flex}>
                  <Text style={[styles.driverName, { color: colors.textPrimary }]}>
                    {d.display_name}
                  </Text>
                  <Text style={[styles.driverMeta, { color: colors.textSecondary }]}>
                    ★ {d.rating_avg.toFixed(1)} · {d.city} · {formatTzs(d.daily_rate_tzs)}
                  </Text>
                </View>
                {active ? (
                  <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {/* STEP 4: FINAL PREVIEW & CONFIRM */}
      {h.step === 4 ? (
        <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Booking Preview
          </Text>

          <View style={styles.summaryRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Service</Text>
            <Text style={[styles.sumVal, { color: colors.textPrimary }]}>
              {selectedServiceLabel}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Pickup</Text>
            <Text style={[styles.sumVal, { color: colors.textPrimary }]} numberOfLines={1}>
              {h.pickupAddress}, {h.pickupCity}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Destination</Text>
            <Text style={[styles.sumVal, { color: colors.textPrimary }]} numberOfLines={1}>
              {h.destAddress}, {h.destCity}
            </Text>
          </View>
          {h.distanceKm ? (
            <View style={styles.summaryRow}>
              <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Route</Text>
              <Text style={[styles.sumVal, { color: colors.textPrimary }]}>
                {h.distanceKm} km · ~{h.durationMin} min
              </Text>
            </View>
          ) : null}
          <View style={styles.summaryRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Schedule</Text>
            <Text style={[styles.sumVal, { color: colors.textPrimary }]}>
              {h.bookingDate} at {h.pickupTime} ({h.durationHours}h)
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Vehicle</Text>
            <Text style={[styles.sumVal, { color: colors.textPrimary }]}>
              {h.hasOwnVehicle
                ? `${h.vehicleYear} ${h.vehicleMake} ${h.vehicleModel} (${h.vehiclePlate.toUpperCase()})`
                : 'Coordinated / Rental'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.sumLabel, { color: colors.textSecondary }]}>Driver</Text>
            <Text style={[styles.sumVal, { color: colors.textPrimary }]}>
              {h.selectedDriver ? h.selectedDriver.display_name : 'Auto-Match Verified Driver'}
            </Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />

          <View style={styles.summaryRow}>
            <Text style={[styles.totalLabel, { color: colors.textPrimary }]}>Estimated Fare</Text>
            <Text style={[styles.totalVal, { color: colors.textPrimary }]}>
              {formatTzs(h.estimatedFareTzs)}
            </Text>
          </View>
        </View>
      ) : null}

      {/* Wizard Navigation Buttons */}
      <View style={styles.navRow}>
        <BrandButton
          label={h.step === 1 ? 'Cancel' : 'Back'}
          variant="secondary"
          onPress={h.goBackStep}
          disabled={h.isSubmitting}
          compact
          style={styles.flex}
        />
        {h.step < 4 ? (
          <BrandButton
            label="Continue"
            icon="arrow-forward"
            onPress={h.goNext}
            compact
            style={styles.flex}
          />
        ) : (
          <BrandButton
            label="Confirm Request"
            icon="checkmark-circle-outline"
            onPress={h.handleSubmit}
            loading={h.isSubmitting}
            compact
            style={styles.flex}
          />
        )}
      </View>

      {/* Service Type Bottom Sheet */}
      <Modal
        visible={serviceModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setServiceModalOpen(false)}
      >
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setServiceModalOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
            <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
              Select Driver Service
            </Text>
            {DRIVER_SERVICE_TYPES.map((s) => {
              const active = s.value === h.bookingType;
              return (
                <Pressable
                  key={s.value}
                  onPress={() => {
                    h.setBookingType(s.value);
                    setServiceModalOpen(false);
                  }}
                  style={[styles.sheetRow, active && { backgroundColor: colors.accentMuted }]}
                >
                  <Text
                    style={[
                      styles.sheetRowText,
                      { color: active ? colors.accent : colors.textPrimary },
                    ]}
                  >
                    {s.label}
                  </Text>
                  {active ? <Ionicons name="checkmark" size={18} color={colors.accent} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      </Modal>
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  stepperRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  stepItem: { flex: 1, alignItems: 'center', gap: 4 },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: { fontSize: 12, fontWeight: '800' },
  stepLabel: { fontSize: 11, fontWeight: '700' },
  pinnedDriver: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
    borderRadius: RovantaRadius.lg,
    borderWidth: 1.2,
  },
  pinnedEyebrow: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7 },
  pinnedNameRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  changeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  changeBtnText: { fontSize: 11.5, fontWeight: '700' },
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 9 },
  sectionTitle: { fontSize: 15, fontWeight: '800', marginBottom: 2 },
  label: { fontSize: 12, fontWeight: '600' },
  dropdown: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1.2,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 4,
  },
  dropdownText: { flex: 1, fontSize: 14, fontWeight: '600' },
  twoCol: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  optionChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.1,
    alignItems: 'center',
  },
  chipText: { fontSize: 12, fontWeight: '700' },
  helperText: { fontSize: 12.5, lineHeight: 19, paddingVertical: 6 },
  driverOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: 12,
    borderWidth: 1.2,
    gap: 11,
  },
  driverName: { fontSize: 13.5, fontWeight: '700' },
  driverMeta: { fontSize: 11.5, marginTop: 1 },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sumLabel: { fontSize: 12.5, fontWeight: '500' },
  sumVal: { fontSize: 13, fontWeight: '700', flex: 1, textAlign: 'right' },
  divider: { height: 1, marginVertical: 4 },
  totalLabel: { fontSize: 14.5, fontWeight: '800' },
  totalVal: { fontSize: 16.5, fontWeight: '800' },
  navRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    padding: RovantaSpacing.lg,
    paddingBottom: 28,
    gap: 6,
  },
  sheetTitle: { fontSize: 16, fontWeight: '800', marginBottom: 4 },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  sheetRowText: { fontSize: 14, fontWeight: '600' },
});

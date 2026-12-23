import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FormInput } from '@/components/ui/FormInput';
import { RovantaRadius } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';
import {
  TANZANIA_REGIONS,
  TRAVEL_SCOPE_OPTIONS,
  VEHICLE_USE_CASES,
  type PricingMode,
  type TravelScope,
} from '../constants/vehicle-options';

interface VehiclePricingAndRegionCardProps {
  travelScope: TravelScope;
  setTravelScope: (v: TravelScope) => void;
  allowedRegions: string[];
  excludedRegions: string[];
  onToggleRegion: (region: string) => void;
  pricingModes: PricingMode[];
  onTogglePricingMode: (mode: PricingMode) => void;
  hourlyRateTzs: string;
  setHourlyRateTzs: (v: string) => void;
  minHours: string;
  setMinHours: (v: string) => void;
  perKmRateTzs: string;
  setPerKmRateTzs: (v: string) => void;
  baseTripFeeTzs: string;
  setBaseTripFeeTzs: (v: string) => void;
  useCases: string[];
  onToggleUseCase: (uc: string) => void;
  disabled?: boolean;
}

export function VehiclePricingAndRegionCard({
  travelScope,
  setTravelScope,
  allowedRegions,
  excludedRegions,
  onToggleRegion,
  pricingModes,
  onTogglePricingMode,
  hourlyRateTzs,
  setHourlyRateTzs,
  minHours,
  setMinHours,
  perKmRateTzs,
  setPerKmRateTzs,
  baseTripFeeTzs,
  setBaseTripFeeTzs,
  useCases,
  onToggleUseCase,
  disabled = false,
}: VehiclePricingAndRegionCardProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const { language } = useTranslation();
  const isSw = language === 'sw';

  const hasHourly = pricingModes.includes('hourly');
  const hasPerKm = pricingModes.includes('per_km');
  const showRegionsPicker =
    travelScope === 'INCLUDE_REGIONS' || travelScope === 'EXCLUDE_REGIONS';
  const activeRegionList =
    travelScope === 'INCLUDE_REGIONS' ? allowedRegions : excludedRegions;

  return (
    <View style={styles.stack}>
      {/* 1. Travel Area & Tanzania Region Limitations */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.titleRow}>
          <Ionicons name="map-outline" size={18} color={colors.textPrimary} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            {isSw ? 'Mipaka ya Safari (Mikoa ya Tanzania)' : 'Travel Area & Region Limits'}
          </Text>
        </View>
        <Text style={[styles.cardHint, { color: colors.textSecondary }]}>
          {isSw
            ? 'Chagua kama gari lako linaenda Tanzania nzima, mikoa maalum pekee, au uondoe baadhi ya mikoa.'
            : 'Choose whether your vehicle goes all over Tanzania, specific included regions, or excludes certain regions.'}
        </Text>

        <View style={styles.scopeGrid}>
          {TRAVEL_SCOPE_OPTIONS.map((opt) => {
            const active = travelScope === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => setTravelScope(opt.value)}
                disabled={disabled}
                style={[
                  styles.scopeTile,
                  {
                    backgroundColor: active ? colors.accent : colors.bgInput,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.scopeLabel,
                    { color: active ? colors.accentOnPrimary : colors.textPrimary },
                  ]}
                >
                  {isSw ? opt.labelSw : opt.labelEn}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {showRegionsPicker ? (
          <View style={styles.regionsBox}>
            <Text style={[styles.subLabel, { color: colors.textSecondary }]}>
              {travelScope === 'INCLUDE_REGIONS'
                ? isSw
                  ? `Chagua mikoa inayoruhusiwa (${activeRegionList.length})`
                  : `Select allowed regions (${activeRegionList.length})`
                : isSw
                  ? `Chagua mikoa ya kuondoa (${activeRegionList.length})`
                  : `Select excluded regions (${activeRegionList.length})`}
            </Text>
            <View style={styles.chipsWrap}>
              {TANZANIA_REGIONS.map((reg) => {
                const picked = activeRegionList.includes(reg);
                const isExclude = travelScope === 'EXCLUDE_REGIONS';
                return (
                  <Pressable
                    key={reg}
                    onPress={() => onToggleRegion(reg)}
                    disabled={disabled}
                    style={[
                      styles.regionChip,
                      {
                        backgroundColor: picked
                          ? isExclude
                            ? colors.dangerMuted
                            : colors.accent
                          : colors.bgInput,
                        borderColor: picked
                          ? isExclude
                            ? colors.danger
                            : colors.accent
                          : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.regionChipText,
                        {
                          color: picked
                            ? isExclude
                              ? colors.dangerText
                              : colors.accentOnPrimary
                            : colors.textPrimary,
                        },
                      ]}
                    >
                      {reg}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}
      </View>

      {/* 2. Flexible Pricing Modes (Daily, Hourly, Per-KM / Moving) */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.titleRow}>
          <Ionicons name="pricetag-outline" size={18} color={colors.textPrimary} />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            {isSw ? 'Njia za Bei (Siku, Saa au Kilomita)' : 'Flexible Pricing (Daily, Hourly & Per-KM)'}
          </Text>
        </View>
        <Text style={[styles.cardHint, { color: colors.textSecondary }]}>
          {isSw
            ? 'Mfano: kuhamisha mizigo / fanicha kwa saa au kwa kilomita (Kirikuu, Canter, Pickup, Van).'
            : 'Ideal for moving furniture, cargo runs, quick errands, or point-to-point transport.'}
        </Text>

        <View style={styles.modeRow}>
          {[
            { key: 'daily' as const, label: isSw ? 'Kwa Siku' : 'Daily Rate' },
            { key: 'hourly' as const, label: isSw ? 'Kwa Saa' : 'Hourly Rate' },
            { key: 'per_km' as const, label: isSw ? 'Kwa KM / Mizigo' : 'Per-KM / Moving' },
          ].map((m) => {
            const active = pricingModes.includes(m.key);
            return (
              <Pressable
                key={m.key}
                onPress={() => onTogglePricingMode(m.key)}
                disabled={disabled || m.key === 'daily'}
                style={[
                  styles.modeChip,
                  {
                    backgroundColor: active ? colors.accent : colors.bgInput,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Ionicons
                  name={active ? 'checkmark-circle' : 'add-circle-outline'}
                  size={14}
                  color={active ? colors.accentOnPrimary : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.modeText,
                    { color: active ? colors.accentOnPrimary : colors.textPrimary },
                  ]}
                >
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {hasHourly ? (
          <View style={styles.twoCol}>
            <FormInput
              label={isSw ? 'Bei kwa Saa (TZS)' : 'Hourly Rate (TZS / hr)'}
              value={hourlyRateTzs}
              onChangeText={(v) => setHourlyRateTzs(v.replace(/\D/g, ''))}
              placeholder="25000"
              icon="time-outline"
              keyboardType="number-pad"
              editable={!disabled}
              compact
              containerStyle={styles.flex}
            />
            <FormInput
              label={isSw ? 'Saa za Chini' : 'Min Hours'}
              value={minHours}
              onChangeText={(v) => setMinHours(v.replace(/\D/g, '').slice(0, 2))}
              placeholder="2"
              icon="hourglass-outline"
              keyboardType="number-pad"
              editable={!disabled}
              compact
              containerStyle={styles.smallCol}
            />
          </View>
        ) : null}

        {hasPerKm ? (
          <View style={styles.twoCol}>
            <FormInput
              label={isSw ? 'Bei kwa KM (TZS)' : 'Per-KM Rate (TZS / km)'}
              value={perKmRateTzs}
              onChangeText={(v) => setPerKmRateTzs(v.replace(/\D/g, ''))}
              placeholder="2500"
              icon="speedometer-outline"
              keyboardType="number-pad"
              editable={!disabled}
              compact
              containerStyle={styles.flex}
            />
            <FormInput
              label={isSw ? 'Ada ya Kuanzia' : 'Base Trip Fee'}
              value={baseTripFeeTzs}
              onChangeText={(v) => setBaseTripFeeTzs(v.replace(/\D/g, ''))}
              placeholder="15000"
              icon="cash-outline"
              keyboardType="number-pad"
              editable={!disabled}
              compact
              containerStyle={styles.flex}
            />
          </View>
        ) : null}

        {/* Customer Needs / Best For */}
        <Text style={[styles.subLabel, { color: colors.textSecondary, marginTop: 4 }]}>
          {isSw ? 'Inafaa Zaidi Kwa (Mahitaji ya Mteja)' : 'Best For (Customer Needs)'}
        </Text>
        <View style={styles.chipsWrap}>
          {VEHICLE_USE_CASES.map((uc) => {
            const picked = useCases.includes(uc);
            return (
              <Pressable
                key={uc}
                onPress={() => onToggleUseCase(uc)}
                disabled={disabled}
                style={[
                  styles.regionChip,
                  {
                    backgroundColor: picked ? colors.accent : colors.bgInput,
                    borderColor: picked ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.regionChipText,
                    { color: picked ? colors.accentOnPrimary : colors.textPrimary },
                  ]}
                >
                  {uc}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: 12 },
  card: {
    borderRadius: RovantaRadius.lg,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cardTitle: { fontSize: 14.5, fontWeight: '800' },
  cardHint: { fontSize: 12, lineHeight: 17 },
  scopeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  scopeTile: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  scopeLabel: { fontSize: 12, fontWeight: '700' },
  regionsBox: { gap: 7, marginTop: 2 },
  subLabel: { fontSize: 12, fontWeight: '700' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  regionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  regionChipText: { fontSize: 11.5, fontWeight: '700' },
  modeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeText: { fontSize: 12, fontWeight: '700' },
  twoCol: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  smallCol: { width: 104 },
});

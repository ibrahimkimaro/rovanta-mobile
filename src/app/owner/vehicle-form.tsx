import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { BrandButton } from '@/components/ui/BrandButton';
import { FormInput } from '@/components/ui/FormInput';
import { VehicleImage } from '@/components/ui/VehicleImage';
import { RovantaRadius, RovantaSpacing, RovantaTypography } from '@/config/theme';
import { VehiclePricingAndRegionCard } from '@/features/owner/components/VehiclePricingAndRegionCard';
import {
  FUEL_TYPES,
  RENTAL_MODES,
  TRANSMISSIONS,
  useVehicleForm,
} from '@/features/owner/hooks/useVehicleForm';
import { SettingsPageShell } from '@/features/settings/components/SettingsPageShell';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useTranslation } from '@/i18n/useTranslation';

export default function OwnerVehicleFormScreen(): React.ReactElement {
  const params = useLocalSearchParams<{ vehicleId?: string }>();
  const vehicleId = typeof params.vehicleId === 'string' ? params.vehicleId : undefined;
  const { colors } = useRovantaTheme();
  const { t } = useTranslation();
  const f = useVehicleForm(vehicleId);

  const [catOpen, setCatOpen] = useState(false);
  const [catSearch, setCatSearch] = useState('');

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return f.categories;
    return f.categories.filter((c) => c.toLowerCase().includes(q));
  }, [f.categories, catSearch]);

  return (
    <SettingsPageShell
      title={f.isEdit ? t('owner_edit_vehicle') : t('owner_add_vehicle')}
      subtitle={t('owner_vehicle_form_sub')}
      error={f.formError}
    >
      {/* Vehicle Photo Upload Card */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.photoHeader}>
          <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
            {t('owner_vehicle_photos')}
          </Text>
          <Text style={[styles.sizeHint, { color: colors.textMuted }]}>
            Any frame · Auto-compressed HD
          </Text>
        </View>
        <View style={styles.photoBox}>
          <VehicleImage
            imageUrl={f.imageUrl}
            galleryUrls={f.galleryUrls}
            height={176}
            borderRadius={12}
          />
          {f.isUploadingPhoto ? (
            <View style={styles.uploadOverlay}>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={styles.uploadText}>Optimizing & uploading...</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.photoActions}>
          <Pressable
            onPress={() => void f.pickImage('library')}
            disabled={f.isUploadingPhoto || f.isSaving}
            style={[styles.photoBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
          >
            <Ionicons name="images-outline" size={17} color={colors.textPrimary} />
            <Text style={[styles.photoBtnText, { color: colors.textPrimary }]}>Gallery</Text>
          </Pressable>
          <Pressable
            onPress={() => void f.pickImage('camera')}
            disabled={f.isUploadingPhoto || f.isSaving}
            style={[styles.photoBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
          >
            <Ionicons name="camera-outline" size={17} color={colors.textPrimary} />
            <Text style={[styles.photoBtnText, { color: colors.textPrimary }]}>Camera</Text>
          </Pressable>
        </View>
      </View>

      {/* Vehicle Details Card */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <FormInput
          label={t('owner_vehicle_title')}
          value={f.title}
          onChangeText={f.setTitle}
          placeholder="e.g. Toyota Land Cruiser Prado TXL"
          icon="car-sport-outline"
          autoCapitalize="words"
          editable={!f.isSaving}
          compact
        />

        <View style={styles.twoCol}>
          <FormInput
            label="Make"
            value={f.make}
            onChangeText={f.setMake}
            placeholder="Toyota"
            icon="construct-outline"
            autoCapitalize="words"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="Model"
            value={f.model}
            onChangeText={f.setModel}
            placeholder="Prado"
            icon="pricetag-outline"
            autoCapitalize="words"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
        </View>

        <View style={styles.twoCol}>
          <FormInput
            label="Year"
            value={f.year}
            onChangeText={(v) => f.setYear(v.replace(/\D/g, '').slice(0, 4))}
            placeholder="2022"
            icon="calendar-outline"
            keyboardType="number-pad"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="Plate Number"
            value={f.plateNumber}
            onChangeText={f.setPlateNumber}
            placeholder="T 412 DQX"
            icon="card-outline"
            autoCapitalize="characters"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
        </View>

        {/* Admin-Managed Category Dropdown */}
        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Vehicle Category</Text>
        <Pressable
          onPress={() => setCatOpen(true)}
          disabled={f.isSaving}
          style={[styles.dropdownBtn, { backgroundColor: colors.bgInput, borderColor: colors.border }]}
          accessibilityRole="button"
          accessibilityLabel="Select vehicle category"
        >
          <Ionicons name="layers-outline" size={17} color={colors.textMuted} />
          <Text style={[styles.dropdownValue, { color: colors.textPrimary }]}>{f.category}</Text>
          <Ionicons name="chevron-down" size={17} color={colors.textSecondary} />
        </Pressable>

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Transmission</Text>
        <View style={styles.twoCol}>
          {TRANSMISSIONS.map((tr) => {
            const active = f.transmission === tr;
            return (
              <Pressable
                key={tr}
                onPress={() => f.setTransmission(tr)}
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

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Fuel Type</Text>
        <View style={styles.twoCol}>
          {FUEL_TYPES.map((fuel) => {
            const active = f.fuelType === fuel;
            return (
              <Pressable
                key={fuel}
                onPress={() => f.setFuelType(fuel)}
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
                  {fuel}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.twoCol}>
          <FormInput
            label="Seats"
            value={f.seats}
            onChangeText={(v) => f.setSeats(v.replace(/\D/g, '').slice(0, 3))}
            placeholder="5"
            icon="people-outline"
            keyboardType="number-pad"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="City"
            value={f.city}
            onChangeText={f.setCity}
            placeholder="Dar es Salaam"
            icon="location-outline"
            autoCapitalize="words"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
        </View>
      </View>

      {/* Pricing & Description Card */}
      <View style={[styles.card, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
        <View style={styles.twoCol}>
          <FormInput
            label="Daily Rate (TZS)"
            value={f.dailyRateTzs}
            onChangeText={(v) => f.setDailyRateTzs(v.replace(/\D/g, ''))}
            placeholder="180000"
            icon="cash-outline"
            keyboardType="number-pad"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
          <FormInput
            label="Deposit (TZS)"
            value={f.depositTzs}
            onChangeText={(v) => f.setDepositTzs(v.replace(/\D/g, ''))}
            placeholder="200000"
            icon="shield-outline"
            keyboardType="number-pad"
            editable={!f.isSaving}
            compact
            containerStyle={styles.flex}
          />
        </View>

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Rental Mode</Text>
        <View style={styles.twoCol}>
          {RENTAL_MODES.map((m) => {
            const active = f.rentalMode === m.value;
            return (
              <Pressable
                key={m.value}
                onPress={() => f.setRentalMode(m.value)}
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
                  {m.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>Description</Text>
        <TextInput
          value={f.descriptionEn}
          onChangeText={f.setDescriptionEn}
          placeholder="Well-maintained, clean interior, cold A/C, ideal for city or safari..."
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={3}
          editable={!f.isSaving}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.bgInput,
              borderColor: colors.border,
              color: colors.textPrimary,
            },
          ]}
        />

      </View>

      <VehiclePricingAndRegionCard
        travelScope={f.travelScope}
        setTravelScope={f.setTravelScope}
        allowedRegions={f.allowedRegions}
        excludedRegions={f.excludedRegions}
        onToggleRegion={f.toggleRegion}
        pricingModes={f.pricingModes}
        onTogglePricingMode={f.togglePricingMode}
        hourlyRateTzs={f.hourlyRateTzs}
        setHourlyRateTzs={f.setHourlyRateTzs}
        minHours={f.minHours}
        setMinHours={f.setMinHours}
        perKmRateTzs={f.perKmRateTzs}
        setPerKmRateTzs={f.setPerKmRateTzs}
        baseTripFeeTzs={f.baseTripFeeTzs}
        setBaseTripFeeTzs={f.setBaseTripFeeTzs}
        useCases={f.useCases}
        onToggleUseCase={f.toggleUseCase}
        disabled={f.isSaving}
      />

      <BrandButton
        label={f.isEdit ? t('owner_save_vehicle') : t('owner_publish_vehicle')}
        icon="checkmark-circle-outline"
        onPress={f.handleSubmit}
        loading={f.isSaving}
        disabled={f.isUploadingPhoto}
      />

      {/* Category Dropdown Bottom Sheet */}
      <Modal
        visible={catOpen}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => setCatOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setCatOpen(false)} />
          <View
            style={[
              styles.sheet,
              { backgroundColor: colors.bgCard, borderColor: colors.border },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.border }]} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.textPrimary }]}>
                Select Category
              </Text>
              <Pressable onPress={() => setCatOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={20} color={colors.textSecondary} />
              </Pressable>
            </View>

            <View
              style={[
                styles.sheetSearch,
                { backgroundColor: colors.bgInput, borderColor: colors.border },
              ]}
            >
              <Ionicons name="search-outline" size={16} color={colors.textMuted} />
              <TextInput
                value={catSearch}
                onChangeText={setCatSearch}
                placeholder="Search categories..."
                placeholderTextColor={colors.textMuted}
                style={[styles.sheetSearchInput, { color: colors.textPrimary }]}
              />
            </View>

            <FlatList
              data={filteredCategories}
              keyExtractor={(item) => item}
              style={styles.sheetList}
              renderItem={({ item }) => {
                const selected = item === f.category;
                return (
                  <Pressable
                    onPress={() => {
                      f.setCategory(item);
                      setCatOpen(false);
                      setCatSearch('');
                    }}
                    style={[
                      styles.catRow,
                      selected && { backgroundColor: colors.accentMuted },
                    ]}
                  >
                    <Text
                      style={[
                        styles.catRowText,
                        { color: selected ? colors.accent : colors.textPrimary },
                      ]}
                    >
                      {item}
                    </Text>
                    {selected ? (
                      <Ionicons name="checkmark" size={18} color={colors.accent} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </SettingsPageShell>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: RovantaRadius.lg, borderWidth: 1, padding: 14, gap: 8 },
  photoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionLabel: { ...RovantaTypography.label, fontSize: 12.5 },
  sizeHint: { fontSize: 11, fontWeight: '500' },
  photoBox: { position: 'relative' },
  uploadOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  photoActions: { flexDirection: 'row', gap: 8, marginTop: 2 },
  photoBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoBtnText: { fontSize: 12.5, fontWeight: '700' },
  twoCol: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  dropdownBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1.2,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 4,
  },
  dropdownValue: { flex: 1, fontSize: 14, fontWeight: '600' },
  optionChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  chipText: { fontSize: 11.5, fontWeight: '700' },
  textArea: {
    minHeight: 78,
    borderRadius: 12,
    borderWidth: 1.2,
    padding: 11,
    fontSize: 13.5,
    textAlignVertical: 'top',
    marginBottom: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '72%',
    borderTopLeftRadius: RovantaRadius.xl,
    borderTopRightRadius: RovantaRadius.xl,
    borderTopWidth: 1,
    paddingHorizontal: RovantaSpacing.lg,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 10,
  },
  handle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center' },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontSize: 16.5, fontWeight: '800' },
  sheetSearch: {
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sheetSearchInput: { flex: 1, fontSize: 13.5 },
  sheetList: { flexGrow: 0 },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  catRowText: { fontSize: 14, fontWeight: '600' },
});

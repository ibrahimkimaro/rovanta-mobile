import React, { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { RovantaMap } from '@/components/map/RovantaMap';
import { GlassSurface } from '@/components/ui/GlassSurface';
import { RovantaRadius, RovantaTypography } from '@/config/theme';
import { SlideToGoOnline } from '@/features/driver/components/SlideToGoOnline';
import { useDriverConsole } from '@/features/driver/hooks/useDriverConsole';
import { useDriverDeviceHealth } from '@/features/driver/hooks/useDriverDeviceHealth';
import { HomeHeader } from '@/features/owner/components/HomeHeader';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useUserLocation } from '@/hooks/useUserLocation';
import { useTranslation } from '@/i18n/useTranslation';
import { formatTzs } from '@/lib/format';
import {
  isVoiceAlertsEnabled,
  setVoiceAlertsEnabled,
  speakAlert,
} from '@/lib/voice-announcer';

export function DriverOverviewView(): React.ReactElement {
  const { colors, isDark } = useRovantaTheme();
  const { t } = useTranslation();
  const { coords, hasPermission, refreshLocation } = useUserLocation();
  const {
    user,
    isOnline,
    earningsTzs,
    completedTrips,
    ratingAvg,
    incomingRequests,
    unreadNotifications,
    isTogglingOnline,
    availabilityError,
    toggleOnline,
  } = useDriverConsole();
  const deviceHealth = useDriverDeviceHealth();
  const [voiceOn, setVoiceOn] = useState(isVoiceAlertsEnabled);
  const prevReqCountRef = useRef<number>(incomingRequests.length);
  const prevOnlineRef = useRef<boolean | null>(null);

  // Keep screen awake while driver is Online
  useEffect(() => {
    if (isOnline) {
      void activateKeepAwakeAsync('rovanta-driver-online');
    } else {
      void deactivateKeepAwake('rovanta-driver-online');
    }
    return () => {
      void deactivateKeepAwake('rovanta-driver-online');
    };
  }, [isOnline]);

  // Hands-free spoken alerts when going online/offline or new trip arrives
  useEffect(() => {
    if (prevOnlineRef.current !== null && prevOnlineRef.current !== isOnline) {
      speakAlert(
        isOnline
          ? 'You are now online on MyRydeLink and ready to receive trip requests.'
          : 'You are now offline.'
      );
    }
    prevOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    if (incomingRequests.length > prevReqCountRef.current) {
      speakAlert(
        `New MyRydeLink trip request received. You have ${incomingRequests.length} pending requests.`
      );
    }
    prevReqCountRef.current = incomingRequests.length;
  }, [incomingRequests.length]);

  const toggleVoice = (): void => {
    const next = !voiceOn;
    setVoiceOn(next);
    setVoiceAlertsEnabled(next);
    if (next) {
      speakAlert('Voice alerts enabled.');
    }
  };

  const kpiGlassBg = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(10, 10, 10, 0.06)';

  return (
    <View style={styles.root}>
      {/* Full-Canvas Native Map */}
      <RovantaMap
        center={coords}
        zoom={14}
        showUserLocation={hasPermission}
        height={undefined}
        borderRadius={0}
        controlsBottomOffset={168}
        style={styles.fullMap}
        onPressLocate={() => void refreshLocation()}
        onPressExpand={() => router.push('/map/nearby')}
      />

      {/* Top Glass Stack: Header + Total Driver Earnings */}
      <View style={styles.topOverlay} pointerEvents="box-none">
        <GlassSurface interactive glassStyle="regular" style={styles.headerCard}>
          <HomeHeader
            fullName={user?.full_name}
            avatarUrl={user?.avatar_url}
            unreadNotifications={unreadNotifications}
            onPressProfile={() => router.push('/(app)/account')}
            onPressNotifications={() => router.push('/notifications')}
          />
        </GlassSurface>

        <GlassSurface interactive glassStyle="regular" style={styles.earningsCard}>
          <View style={styles.earningsRow}>
            <View>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                {t('driver_total_earnings')}
              </Text>
              <Text style={[styles.earnings, { color: colors.textPrimary }]}>
                {formatTzs(earningsTzs)}
              </Text>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: isOnline ? colors.successMuted : kpiGlassBg },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: isOnline ? colors.success : colors.textMuted },
                ]}
              />
              <Text
                style={[
                  styles.statusLabel,
                  { color: isOnline ? colors.successText : colors.textSecondary },
                ]}
              >
                {isOnline ? t('online') : t('offline')}
              </Text>
            </View>
          </View>

          <View style={styles.kpiRow}>
            <View style={[styles.kpiPill, { backgroundColor: kpiGlassBg }]}>
              <Ionicons name="checkmark-done-outline" size={14} color={colors.accent} />
              <Text style={[styles.kpiText, { color: colors.textPrimary }]}>
                {completedTrips} Trips
              </Text>
            </View>
            <View style={[styles.kpiPill, { backgroundColor: kpiGlassBg }]}>
              <Ionicons name="star-outline" size={14} color={colors.warning} />
              <Text style={[styles.kpiText, { color: colors.textPrimary }]}>
                {ratingAvg > 0 ? ratingAvg.toFixed(1) : 'New'}
              </Text>
            </View>
            <View style={[styles.kpiPill, { backgroundColor: kpiGlassBg }]}>
              <Ionicons name="flash-outline" size={14} color={colors.info} />
              <Text style={[styles.kpiText, { color: colors.textPrimary }]}>
                {incomingRequests.length} New
              </Text>
            </View>
          </View>

          {/* Live Telemetry Row: Battery, Cellular Signal & Hands-Free Voice Toggle */}
          <View style={styles.telemetryRow}>
            <View
              style={[
                styles.telemetryChip,
                {
                  backgroundColor: deviceHealth.isLowBattery
                    ? colors.dangerMuted
                    : kpiGlassBg,
                },
              ]}
            >
              <Ionicons
                name={
                  deviceHealth.isCharging
                    ? 'battery-charging'
                    : deviceHealth.isLowBattery
                      ? 'battery-dead'
                      : 'battery-half'
                }
                size={13}
                color={deviceHealth.isLowBattery ? colors.danger : colors.success}
              />
              <Text
                style={[
                  styles.telemetryText,
                  { color: deviceHealth.isLowBattery ? colors.dangerText : colors.textSecondary },
                ]}
              >
                {deviceHealth.batteryPercent !== null ? `${deviceHealth.batteryPercent}%` : '--'}
              </Text>
            </View>

            <View style={[styles.telemetryChip, { backgroundColor: kpiGlassBg }]}>
              <Ionicons name="cellular-outline" size={13} color={colors.textPrimary} />
              <Text style={[styles.telemetryText, { color: colors.textSecondary }]}>
                {deviceHealth.networkLabel}
              </Text>
            </View>

            <Pressable
              onPress={toggleVoice}
              style={[styles.telemetryChip, { backgroundColor: kpiGlassBg }]}
              accessibilityLabel="Toggle hands-free voice alerts"
            >
              <Ionicons
                name={voiceOn ? 'volume-high-outline' : 'volume-mute-outline'}
                size={13}
                color={voiceOn ? colors.success : colors.textMuted}
              />
              <Text style={[styles.telemetryText, { color: colors.textSecondary }]}>
                {voiceOn ? 'Voice On' : 'Muted'}
              </Text>
            </Pressable>
          </View>
        </GlassSurface>
      </View>

      {/* Bottom Glass Bolt-Style Slide to Go Online */}
      <View style={styles.bottomOverlay} pointerEvents="box-none">
        {availabilityError ? (
          <GlassSurface
            tintColor={isDark ? 'rgba(159, 18, 57, 0.85)' : 'rgba(255, 228, 230, 0.92)'}
            style={styles.errBox}
          >
            <Ionicons name="alert-circle" size={16} color={colors.danger} />
            <Text style={[styles.errText, { color: isDark ? '#FFE4E6' : colors.dangerText }]}>
              {availabilityError}
            </Text>
          </GlassSurface>
        ) : null}

        <SlideToGoOnline
          isOnline={isOnline}
          loading={isTogglingOnline}
          onSlideComplete={() => toggleOnline(coords)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, position: 'relative' },
  fullMap: { flex: 1, borderWidth: 0 },
  topOverlay: {
    position: 'absolute',
    top: 10,
    left: 14,
    right: 14,
    gap: 10,
  },
  headerCard: {
    borderRadius: RovantaRadius.lg,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  earningsCard: {
    borderRadius: RovantaRadius.lg,
    padding: 13,
    gap: 10,
  },
  earningsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  label: { ...RovantaTypography.caption, fontSize: 11.5 },
  earnings: { fontSize: 21, fontWeight: '800', marginTop: 1 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RovantaRadius.pill,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 11.5, fontWeight: '700' },
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 7,
    borderRadius: RovantaRadius.sm,
  },
  kpiText: { fontSize: 11.5, fontWeight: '700' },
  telemetryRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  telemetryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  telemetryText: { fontSize: 10.5, fontWeight: '700' },
  bottomOverlay: {
    position: 'absolute',
    bottom: 94,
    left: 14,
    right: 14,
    gap: 8,
  },
  errBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: RovantaRadius.md,
  },
  errText: { fontSize: 12, fontWeight: '600', flex: 1 },
});

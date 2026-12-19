import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DriverTripsView } from '@/features/driver/components/DriverTripsView';
import { OwnerBookingsView } from '@/features/owner/components/OwnerBookingsView';
import { RenterTripsView } from '@/features/renter/components/RenterTripsView';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useAuthStore } from '@/store/auth-store';

export default function BookingsTabScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const accountType = useAuthStore((s) => s.user?.account_type);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      {accountType === 'business' ? (
        <OwnerBookingsView />
      ) : accountType === 'driver' ? (
        <DriverTripsView />
      ) : (
        <RenterTripsView />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

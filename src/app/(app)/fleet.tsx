import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DriverRequestsView } from '@/features/driver/components/DriverRequestsView';
import { OwnerFleetView } from '@/features/owner/components/OwnerFleetView';
import { RenterDriversView } from '@/features/renter/components/RenterDriversView';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useAuthStore } from '@/store/auth-store';

export default function FleetTabScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const accountType = useAuthStore((s) => s.user?.account_type);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      {accountType === 'business' ? (
        <OwnerFleetView />
      ) : accountType === 'driver' ? (
        <DriverRequestsView />
      ) : (
        <RenterDriversView />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DriverOverviewView } from '@/features/driver/components/DriverOverviewView';
import { OwnerOverviewView } from '@/features/owner/components/OwnerOverviewView';
import { RenterExploreView } from '@/features/renter/components/RenterExploreView';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useAuthStore } from '@/store/auth-store';

export default function HomeTabScreen(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const accountType = useAuthStore((s) => s.user?.account_type);

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bgPrimary }]} edges={['top']}>
      {accountType === 'business' ? (
        <OwnerOverviewView />
      ) : accountType === 'driver' ? (
        <DriverOverviewView />
      ) : (
        <RenterExploreView />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});

import React, { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/components/navigation/FloatingTabBar';
import { fetchCurrentUser } from '@/features/auth/api/auth-api';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { useAuthStore } from '@/store/auth-store';

export default function AppTabsLayout(): React.ReactElement {
  const { colors } = useRovantaTheme();
  const accessToken = useAuthStore((s) => s.accessToken);
  const updateUser = useAuthStore((s) => s.updateUser);

  const meQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: ({ signal }) => fetchCurrentUser(signal),
    enabled: Boolean(accessToken),
    staleTime: 60_000,
  });

  useEffect(() => {
    if (meQuery.data) {
      void updateUser(meQuery.data);
    }
  }, [meQuery.data, updateUser]);

  return (
    <>
      <Tabs
        tabBar={(props) => <FloatingTabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: {
            backgroundColor: colors.bgPrimary,
          },
        }}
      >
        <Tabs.Screen name="home" />
        <Tabs.Screen name="fleet" />
        <Tabs.Screen name="bookings" />
        <Tabs.Screen name="messages" />
        <Tabs.Screen name="account" />
      </Tabs>
    </>
  );
}

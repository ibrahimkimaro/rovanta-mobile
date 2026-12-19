import React from 'react';
import { Stack } from 'expo-router';
import { RovantaColors } from '@/config/theme';

export default function AuthLayout(): React.ReactElement {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: RovantaColors.bgPrimary },
        animation: 'slide_from_right',
      }}
    />
  );
}

import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
}

export function BrandLogo({
  size = 'md',
  subtitle,
}: BrandLogoProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const width = size === 'sm' ? 96 : size === 'lg' ? 164 : 128;
  const height = size === 'sm' ? 32 : size === 'lg' ? 54 : 42;

  return (
    <View style={styles.wrap}>
      <View style={styles.pill}>
        <Image
          source={require('../../../assets/images/myrydelink-logo.png')}
          style={{ width, height }}
          resizeMode="contain"
          accessibilityLabel="MyRydeLink"
        />
      </View>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4 },
  pill: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  subtitle: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase' },
});

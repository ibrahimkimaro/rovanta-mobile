import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

const rideFlareLogoLight = require('../../../assets/images/rideflare-logo.png');
const rideFlareLogoDark = require('../../../assets/images/rideflare-logo-dark.png');
const rideFlareMarkLight = require('../../../assets/images/rideflare-mark.png');
const rideFlareMarkDark = require('../../../assets/images/rideflare-mark-dark.png');

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
}

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  subtitle,
}: BrandLogoProps): React.ReactElement {
  const { isDark, colors } = useRovantaTheme();

  const fullW = size === 'sm' ? 128 : size === 'lg' ? 210 : 158;
  const fullH = size === 'sm' ? 38 : size === 'lg' ? 62 : 46;
  const markSize = size === 'sm' ? 32 : size === 'lg' ? 54 : 40;

  return (
    <View style={styles.wrap}>
      {showWordmark ? (
        <Image
          source={isDark ? rideFlareLogoDark : rideFlareLogoLight}
          style={{ width: fullW, height: fullH }}
          resizeMode="contain"
          accessibilityLabel="RideFlare"
        />
      ) : (
        <Image
          source={isDark ? rideFlareMarkDark : rideFlareMarkLight}
          style={{ width: markSize, height: markSize }}
          resizeMode="contain"
          accessibilityLabel="RideFlare"
        />
      )}
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    marginTop: 2,
  },
});

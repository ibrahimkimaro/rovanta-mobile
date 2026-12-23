import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

const myRydeMark = require('../../../assets/images/myrydelink-mark.png');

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

  const badgeW = size === 'sm' ? 44 : size === 'lg' ? 76 : 56;
  const badgeH = size === 'sm' ? 28 : size === 'lg' ? 46 : 34;
  const markW = size === 'sm' ? 34 : size === 'lg' ? 60 : 44;
  const markH = size === 'sm' ? 15 : size === 'lg' ? 25 : 19;
  const fontSize = size === 'sm' ? 17 : size === 'lg' ? 26 : 20;

  const primaryWord = isDark ? '#FFFFFF' : '#041B4D';
  const rydeWord = isDark ? '#2190FF' : '#0068FF';

  return (
    <View style={styles.row}>
      <View
        style={[
          styles.badge,
          {
            width: badgeW,
            height: badgeH,
            borderRadius: size === 'lg' ? 14 : 10,
            borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(4,27,77,0.10)',
          },
        ]}
      >
        <Image
          source={myRydeMark}
          style={{ width: markW, height: markH }}
          resizeMode="contain"
          accessibilityLabel="MyRydeLink"
        />
      </View>

      {showWordmark ? (
        <View>
          <Text style={[styles.wordmark, { fontSize }]}>
            <Text style={{ color: primaryWord }}>MY </Text>
            <Text style={{ color: rydeWord }}>RIDE </Text>
            <Text style={{ color: primaryWord }}>LINK</Text>
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  subtitle: {
    fontSize: 9.5,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    marginTop: 1,
  },
});

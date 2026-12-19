import React, { useEffect, useState } from 'react';
import { StyleSheet, View, type DimensionValue } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { RovantaRadius } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { resolveMediaUrl } from '@/lib/format';

interface VehicleImageProps {
  imageUrl?: string | null;
  galleryUrls?: readonly string[];
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
}

export function VehicleImage({
  imageUrl,
  galleryUrls,
  width = '100%',
  height = 160,
  borderRadius = RovantaRadius.md,
}: VehicleImageProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const primary = resolveMediaUrl(imageUrl) ?? resolveMediaUrl(galleryUrls?.[0]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [primary]);

  return (
    <View
      style={[
        styles.wrap,
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.bgInput,
          borderColor: colors.borderSubtle,
        },
      ]}
    >
      {primary && !failed ? (
        <Image
          source={{ uri: primary }}
          style={styles.img}
          contentFit="cover"
          cachePolicy="disk"
          transition={180}
          onError={() => setFailed(true)}
        />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="car-sport-outline" size={34} color={colors.textMuted} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  img: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';
import { getUserInitials, resolveMediaUrl } from '@/lib/format';

interface UserAvatarProps {
  avatarUrl?: string | null;
  fullName?: string | null;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
}

export function UserAvatar({
  avatarUrl,
  fullName,
  size = 44,
  borderColor,
  borderWidth = 1.5,
}: UserAvatarProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const resolvedUri = resolveMediaUrl(avatarUrl);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [resolvedUri]);

  const initials = getUserInitials(fullName);
  const fontSize = Math.max(10, Math.round(size * 0.34));

  return (
    <View
      style={[
        styles.wrap,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth,
          borderColor: borderColor ?? colors.border,
          backgroundColor: colors.bgElevated,
        },
      ]}
    >
      {resolvedUri && !failed ? (
        <Image
          source={{ uri: resolvedUri }}
          style={styles.img}
          contentFit="cover"
          cachePolicy="disk"
          transition={120}
          onError={() => setFailed(true)}
        />
      ) : (
        <Text style={[styles.initials, { fontSize, color: colors.textPrimary }]}>{initials}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
  },
  initials: {
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});

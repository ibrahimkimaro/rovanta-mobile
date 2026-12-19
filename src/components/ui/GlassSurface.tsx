import React from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { GlassView, isLiquidGlassAvailable, type GlassStyle } from 'expo-glass-effect';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface GlassSurfaceProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tintColor?: string;
  glassStyle?: GlassStyle;
  interactive?: boolean;
}

export function GlassSurface({
  children,
  style,
  tintColor,
  glassStyle = 'regular',
  interactive = false,
}: GlassSurfaceProps): React.ReactElement {
  const { isDark } = useRovantaTheme();

  const fallbackBg =
    tintColor ?? (isDark ? 'rgba(18, 18, 22, 0.56)' : 'rgba(255, 255, 255, 0.64)');
  const borderColor = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.65)';

  if (Platform.OS === 'ios' && isLiquidGlassAvailable()) {
    return (
      <GlassView
        glassEffectStyle={glassStyle}
        colorScheme={isDark ? 'dark' : 'light'}
        tintColor={tintColor}
        isInteractive={interactive}
        style={[styles.iosGlass, style]}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View style={[styles.fallbackBase, { backgroundColor: fallbackBg, borderColor }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  iosGlass: {
    overflow: 'hidden',
  },
  fallbackBase: {
    borderWidth: 1,
    overflow: 'hidden',
  },
});

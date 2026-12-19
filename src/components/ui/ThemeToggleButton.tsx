import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { RovantaRadius } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

export function ThemeToggleButton(): React.ReactElement {
  const { colors, isDark, toggleTheme } = useRovantaTheme();
  const rotation = useSharedValue(isDark ? 0 : 180);
  const scale = useSharedValue(1);

  useEffect(() => {
    rotation.value = withSpring(isDark ? 0 : 180, { damping: 14, stiffness: 180 });
    scale.value = withSequence(
      withTiming(0.72, { duration: 90 }),
      withSpring(1, { damping: 12, stiffness: 240 })
    );
  }, [isDark, rotation, scale]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }, { scale: scale.value }],
  }));

  return (
    <Pressable
      onPress={toggleTheme}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: colors.bgElevated,
          borderColor: colors.border,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      <Animated.View style={iconStyle}>
        <Ionicons
          name={isDark ? 'sunny' : 'moon'}
          size={18}
          color={isDark ? '#FBBF24' : '#18181B'}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 38,
    height: 38,
    borderRadius: RovantaRadius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

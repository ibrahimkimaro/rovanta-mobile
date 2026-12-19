import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { RovantaRadius, RovantaTypography } from '@/config/theme';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';

interface BrandButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function BrandButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  compact = false,
  icon,
  style,
}: BrandButtonProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const scale = useSharedValue(1);
  const isBlocked = disabled || loading;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: isBlocked ? 0.58 : 1,
  }));

  const handlePressIn = (): void => {
    if (!isBlocked) {
      scale.value = withSpring(0.97, { damping: 16, stiffness: 320 });
    }
  };

  const handlePressOut = (): void => {
    scale.value = withSpring(1, { damping: 16, stiffness: 320 });
  };

  const textColor =
    variant === 'primary'
      ? colors.accentOnPrimary
      : variant === 'outline'
        ? colors.accent
        : variant === 'ghost'
          ? colors.textSecondary
          : colors.textPrimary;

  const content = loading ? (
    <ActivityIndicator
      size="small"
      color={variant === 'primary' ? colors.accentOnPrimary : colors.accent}
    />
  ) : (
    <>
      {icon ? <Ionicons name={icon} size={18} color={textColor} /> : null}
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </>
  );

  const height = compact ? 46 : 52;

  if (variant === 'primary') {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isBlocked}
        accessibilityRole="button"
        accessibilityState={{ disabled: isBlocked, busy: loading }}
        style={[styles.wrapper, animatedStyle, style]}
      >
        <LinearGradient
          colors={[...colors.gradientAccent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.gradient, { height }]}
        >
          {content}
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={isBlocked}
      accessibilityRole="button"
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      style={[
        styles.wrapper,
        styles.nonPrimary,
        { height: variant === 'ghost' ? 42 : height },
        variant === 'secondary' && {
          backgroundColor: colors.bgCard,
          borderWidth: 1,
          borderColor: colors.border,
        },
        variant === 'outline' && {
          backgroundColor: 'transparent',
          borderWidth: 1.2,
          borderColor: colors.accentBorder,
        },
        animatedStyle,
        style,
      ]}
    >
      {content}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RovantaRadius.md,
    overflow: 'hidden',
  },
  gradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
  },
  nonPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  label: {
    ...RovantaTypography.label,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

import React, { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useRovantaTheme } from '@/hooks/useRovantaTheme';

interface SwipeableMessageRowProps {
  disabled?: boolean;
  onSwipeReply: () => void;
  children: React.ReactNode;
}

const SWIPE_THRESHOLD = 52;
const MAX_SWIPE = 74;

export const SwipeableMessageRow = React.memo(function SwipeableMessageRow({
  disabled = false,
  onSwipeReply,
  children,
}: SwipeableMessageRowProps): React.ReactElement {
  const { colors } = useRovantaTheme();
  const translateX = useSharedValue(0);
  const triggered = useSharedValue(false);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!disabled)
        .activeOffsetX([18, 999])
        .failOffsetY([-6, 6])
        .onUpdate((e) => {
          const clamped = Math.max(0, Math.min(MAX_SWIPE, e.translationX));
          translateX.value = clamped;
          if (clamped >= SWIPE_THRESHOLD && !triggered.value) {
            triggered.value = true;
          }
        })
        .onEnd(() => {
          if (triggered.value) {
            runOnJS(onSwipeReply)();
          }
          triggered.value = false;
          translateX.value = withSpring(0, { damping: 18, stiffness: 260 });
        }),
    [disabled, onSwipeReply, translateX, triggered]
  );

  const rowStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: Math.min(1, translateX.value / SWIPE_THRESHOLD),
    transform: [{ scale: 0.7 + 0.3 * Math.min(1, translateX.value / SWIPE_THRESHOLD) }],
  }));

  return (
    <View style={styles.wrap}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.replyBadge,
          { backgroundColor: colors.bgElevated, borderColor: colors.border },
          iconStyle,
        ]}
      >
        <Ionicons name="arrow-undo" size={15} color={colors.accent} />
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </GestureDetector>
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  replyBadge: {
    position: 'absolute',
    left: 6,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

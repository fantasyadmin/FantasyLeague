import React, { useCallback } from 'react';
import { Pressable as RNPressable } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { motion } from '../theme/tokens';

const AnimatedPressable = Animated.createAnimatedComponent(RNPressable);

/** Pressable with a subtle scale on press (does not change layout bounds) and optional haptic tick. */
export function Pressable({ onPress, haptic = true, disabled, style, scaleTo = 0.97, children, ...rest }) {
  const scale = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const handlePress = useCallback((e) => {
    if (haptic) Haptics.selectionAsync().catch(() => {});
    onPress && onPress(e);
  }, [onPress, haptic]);
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      disabled={disabled}
      onPress={handlePress}
      onPressIn={() => { scale.value = withTiming(scaleTo, { duration: motion.fast }); }}
      onPressOut={() => { scale.value = withTiming(1, { duration: motion.base }); }}
      style={[anim, style]}
    >
      {children}
    </AnimatedPressable>
  );
}

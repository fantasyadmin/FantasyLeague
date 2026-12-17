import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeProvider';

/** Loading placeholder instead of a blank screen or a long spinner. */
export function Skeleton({ height = 20, width = '100%', radius = 10, style }) {
  const { colors } = useTheme();
  const o = useSharedValue(0.5);
  useEffect(() => { o.value = withRepeat(withTiming(1, { duration: 800 }), -1, true); }, [o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ height, width, borderRadius: radius, backgroundColor: colors.surfaceAlt }, a, style]} />;
}

export function SkeletonList({ rows = 5, height = 64 }) {
  return (
    <View style={{ gap: 12 }}>
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} height={height} radius={16} />)}
    </View>
  );
}

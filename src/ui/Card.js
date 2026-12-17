import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { radius } from '../theme/tokens';

export function Card({ children, style, padded = true, raised }) {
  const { colors, shadow } = useTheme();
  return (
    <View
      style={[
        { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
        raised ? shadow.raised : shadow.card,
        padded && { padding: 16 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

import React from 'react';
import { View } from 'react-native';
import { Icon, Text } from '../ui';
import { useTheme } from '../theme/ThemeProvider';

export default function LocationMap({ lat, lng, style }) {
  const { colors } = useTheme();
  return (
    <View style={[{ height: 140, borderRadius: 18, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', gap: 6 }, style]}>
      <Icon name="location" size={32} tone="action" />
      <Text variant="label" tone="muted" style={{ writingDirection: 'ltr' }}>{`‎${lat.toFixed(5)}, ${lng.toFixed(5)}‎`}</Text>
    </View>
  );
}

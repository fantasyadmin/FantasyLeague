import React from 'react';
import { View } from 'react-native';
import { Text } from './Text';

/** A number with a label (profile statistics, budget, points). */
export function Stat({ value, label, tone = 'text', align = 'center' }) {
  return (
    <View style={{ alignItems: align === 'center' ? 'center' : 'flex-start', gap: 2, minWidth: 64 }}>
      <Text variant="number" tone={tone}>{value ?? '–'}</Text>
      <Text variant="caption" tone="muted" center>{label}</Text>
    </View>
  );
}

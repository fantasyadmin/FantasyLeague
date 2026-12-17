import React from 'react';
import { View } from 'react-native';
import { Pressable } from './Pressable';
import { Text } from './Text';
import { Icon } from './Icon';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** Number input made of - / + buttons (faster and safer than a keyboard for small counts). */
export function Stepper({ label, value, onChange, min = 0, max = 99 }) {
  const { colors } = useTheme();
  const btn = (name, delta, disabled) => (
    <Pressable onPress={() => onChange(Math.min(max, Math.max(min, value + delta)))} disabled={disabled} accessibilityLabel={`${delta > 0 ? 'הוסף' : 'הפחת'} ${label}`} hitSlop={6}>
      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }}>
        <Icon name={name} size={24} />
      </View>
    </Pressable>
  );
  return (
    <View style={[row, { alignItems: 'center', justifyContent: 'space-between', minHeight: 64, paddingHorizontal: 14, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border }]}>
      <Text variant="bodyStrong" style={{ flex: 1 }}>{label}</Text>
      <View style={[row, { alignItems: 'center', gap: 14 }]}>
        {btn('remove', -1, value <= min)}
        <Text variant="number" style={{ minWidth: 34, textAlign: 'center' }} accessibilityLiveRegion="polite">{value}</Text>
        {btn('add', 1, value >= max)}
      </View>
    </View>
  );
}

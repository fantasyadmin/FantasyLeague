import React from 'react';
import { View } from 'react-native';
import { Text } from './Text';
import { Icon } from './Icon';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** Small status pill. Always icon + text (colour is never the only signal). */
export function Badge({ label, tone = 'neutral', icon }) {
  const { colors } = useTheme();
  const t = {
    neutral: [colors.surfaceAlt, colors.text],
    success: [colors.successBg, colors.success],
    danger: [colors.dangerBg, colors.danger],
    warning: [colors.warningBg, colors.text],
    brand: [colors.primary, colors.onPrimary],
  }[tone];
  return (
    <View style={[row, { alignSelf: 'flex-start', alignItems: 'center', gap: 4, backgroundColor: t[0], paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }]}>
      {icon ? <Icon name={icon} size={14} color={t[1]} /> : null}
      <Text variant="caption" tone={t[1]} style={{ fontFamily: 'Heebo_500Medium' }}>{label}</Text>
    </View>
  );
}

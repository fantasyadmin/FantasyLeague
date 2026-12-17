import React from 'react';
import { View } from 'react-native';
import { Text } from './Text';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

export const PASS_LABELS = ['לא מספיק תווים', 'חלשה', 'בינונית', 'חזקה', 'מאובטחת'];

export function passwordScore(p) {
  if (!p || p.length < 7) return 0;
  let s = 1;
  if (p.length >= 10) s++;
  if (/[A-Za-z]/.test(p) && /\d/.test(p)) s++;
  if (/[^A-Za-z0-9]/.test(p) && p.length >= 8) s++;
  return Math.min(s, 4);
}

/** Password strength: bar + label (the label carries the meaning, not only colour). */
export function PasswordMeter({ password }) {
  const { colors } = useTheme();
  if (!password) return null;
  const score = passwordScore(password);
  const fill = [colors.danger, '#D97706', '#B7791F', colors.success, colors.success][score];
  return (
    <View style={{ gap: 6 }}>
      <View style={[row, { gap: 4 }]}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i < score || (score === 0 && i === 0) ? fill : colors.border }} />
        ))}
      </View>
      <Text variant="caption" tone="muted">חוזק הסיסמה: {PASS_LABELS[score]}</Text>
    </View>
  );
}

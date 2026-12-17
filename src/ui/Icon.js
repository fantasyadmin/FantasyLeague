import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';

/** One icon family (Ionicons, outline style) used everywhere. */
export function Icon({ name, size = 24, color, tone = 'text', style }) {
  const { colors } = useTheme();
  const c = color || { text: colors.text, muted: colors.textMuted, primary: colors.primary, action: colors.action, onPrimary: colors.onPrimary, onHeader: colors.onHeader, danger: colors.danger, success: colors.success }[tone] || tone;
  return <Ionicons name={name} size={size} color={c} style={style} />;
}

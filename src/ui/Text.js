import React from 'react';
import { Text as RNText } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { type } from '../theme/tokens';

/** Themed text. `variant` is one of the type scale entries; `tone` picks a semantic colour. */
export function Text({ variant = 'body', tone = 'text', style, center, children, ...rest }) {
  const { colors } = useTheme();
  const color = {
    text: colors.text,
    muted: colors.textMuted,
    primary: colors.primary,
    action: colors.action,
    onPrimary: colors.onPrimary,
    onHeader: colors.onHeader,
    onHeaderMuted: colors.onHeaderMuted,
    danger: colors.danger,
    success: colors.success,
    link: colors.link,
  }[tone] || tone;
  return (
    <RNText
      {...rest}
      style={[type[variant], { color, writingDirection: 'rtl', textAlign: 'right' }, center && { textAlign: 'center' }, style]}
    >
      {children}
    </RNText>
  );
}

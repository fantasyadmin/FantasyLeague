import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Pressable } from './Pressable';
import { Text } from './Text';
import { Icon } from './Icon';
import { useTheme } from '../theme/ThemeProvider';
import { radius } from '../theme/tokens';
import { row } from '../theme/rtl';

/**
 * variant: primary (the one main action of a screen, coral) | secondary (navy) | soft | ghost | danger | dangerGhost | success
 * Min height 52 so every button is a comfortable touch target.
 */
export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, small, style, accessibilityLabel }) {
  const { colors, shadow } = useTheme();
  const v = {
    primary: { bg: colors.action, fg: colors.onAction, border: 'transparent' },
    secondary: { bg: colors.primary, fg: colors.onPrimary, border: 'transparent' },
    soft: { bg: colors.surfaceAlt, fg: colors.text, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.link, border: 'transparent' },
    danger: { bg: colors.danger, fg: '#FFFFFF', border: 'transparent' },
    dangerGhost: { bg: 'transparent', fg: colors.danger, border: 'transparent' },   // a quiet but clearly destructive action (cancel a match, log out)
    success: { bg: colors.success, fg: '#FFFFFF', border: 'transparent' },
  }[variant];
  const off = disabled || loading;
  return (
    <Pressable
      onPress={off ? undefined : onPress}
      disabled={off}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      style={[
        {
          minHeight: small ? 40 : 52,
          paddingHorizontal: small ? 16 : 24,
          borderRadius: radius.md,
          backgroundColor: v.bg,
          borderWidth: v.border === 'transparent' ? 0 : 1,
          borderColor: v.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: off ? 0.5 : 1,
        },
        variant === 'primary' && !off && shadow.card,
        style,
      ]}
    >
      <View style={[row, { alignItems: 'center', gap: 8 }]}>
        {loading ? <ActivityIndicator color={v.fg} /> : icon ? <Icon name={icon} size={small ? 18 : 22} color={v.fg} /> : null}
        <Text variant={small ? 'label' : 'bodyStrong'} tone={v.fg}>{title}</Text>
      </View>
    </Pressable>
  );
}

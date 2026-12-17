import React from 'react';
import { View } from 'react-native';
import { Pressable } from './Pressable';
import { Text } from './Text';
import { Icon } from './Icon';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** Standard list row: leading visual, title/subtitle, trailing content, optional chevron. */
export function ListRow({ leading, title, subtitle, trailing, onPress, chevron, highlight, style, accessibilityLabel }) {
  const { colors } = useTheme();
  const inner = (
    <View
      style={[
        row,
        {
          alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 10, paddingHorizontal: 14,
          backgroundColor: highlight ? colors.surfaceAlt : colors.surface,
          borderRadius: 16, borderWidth: 1, borderColor: highlight ? colors.link : colors.border,
        },
        style,
      ]}
    >
      {leading}
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bodyStrong" numberOfLines={1}>{title}</Text>
        {subtitle ? <Text variant="caption" tone="muted" numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {trailing}
      {chevron ? <Icon name="chevron-back" size={20} tone="muted" /> : null}
    </View>
  );
  return onPress ? <Pressable onPress={onPress} accessibilityLabel={accessibilityLabel || title}>{inner}</Pressable> : inner;
}

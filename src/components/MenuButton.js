import React from 'react';
import { View } from 'react-native';
import { Pressable, Text, Icon } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** A navigation tile on the home screen: icon, label, optional badge count. */
export default function MenuButton({ title, icon, onPress, badge, tone = 'default', style }) {
  const { colors, shadow } = useTheme();
  const tint = tone === 'danger' ? colors.danger : colors.primary;
  return (
    <Pressable onPress={onPress} accessibilityLabel={badge ? `${title}, ${badge} ממתינים` : title} style={[{ flexGrow: 1, flexBasis: '45%' }, style]}>
      <View style={[shadow.card, { backgroundColor: colors.surface, borderRadius: 18, borderWidth: 1, borderColor: colors.border, padding: 14, minHeight: 92, justifyContent: 'space-between', gap: 8 }]}>
        <View style={[row, { justifyContent: 'space-between', alignItems: 'center' }]}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={icon} size={22} color={tint} />
          </View>
          {badge ? (
            <View style={{ minWidth: 24, height: 24, borderRadius: 12, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 }}>
              <Text variant="caption" tone={colors.onAction} style={{ fontFamily: 'Heebo_700Bold' }}>{badge}</Text>
            </View>
          ) : null}
        </View>
        <Text variant="bodyStrong" numberOfLines={2}>{title}</Text>
      </View>
    </Pressable>
  );
}

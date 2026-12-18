import React from 'react';
import { View } from 'react-native';
import { Icon, Pressable, Text } from '../ui';
import { MAX_POSITIONS, POSITIONS, positionLabel, togglePosition } from '../lib/positions';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** Choose up to 3 roles and star the main one. "Flexible" stands alone. */
export default function PositionPicker({ positions, main, onChange }) {
  const { colors } = useTheme();
  const set = (next) => onChange({ positions: next, main: next.includes(main) ? main : next[0] || null });
  return (
    <View style={{ gap: 14 }}>
      <View style={[row, { flexWrap: 'wrap', gap: 10 }]}>
        {POSITIONS.map((p) => {
          const on = positions.includes(p.code);
          const full = !on && p.code !== 'ANY' && positions.filter((x) => x !== 'ANY').length >= MAX_POSITIONS;
          return (
            // two even columns; "flexible" (the 7th) grows across the last row, which also says it stands alone
            <Pressable key={p.code} onPress={() => set(togglePosition(positions, p.code))} disabled={full} style={{ flexBasis: '46%', flexGrow: 1 }}
              accessibilityLabel={`${p.label}${on ? ', נבחר' : ''}`} accessibilityState={{ selected: on, disabled: full }}>
              <View style={[row, {
                minHeight: 52, paddingHorizontal: 16, borderRadius: 16, alignItems: 'center', justifyContent: 'center', gap: 8,
                backgroundColor: on ? colors.primary : colors.surfaceAlt, borderWidth: 1, borderColor: on ? colors.primary : colors.border, opacity: full ? 0.45 : 1,
              }]}>
                <Icon name={p.icon} size={20} color={on ? colors.onPrimary : colors.text} />
                <Text variant="bodyStrong" tone={on ? 'onPrimary' : 'text'}>{p.label}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
      {positions.length > 1 ? (
        <View style={{ gap: 8 }}>
          <Text variant="label" tone="muted">איפה אתה הכי טוב? (התפקיד העיקרי)</Text>
          <View style={[row, { gap: 8, flexWrap: 'wrap' }]}>
            {positions.map((code) => (
              <Pressable key={code} onPress={() => onChange({ positions, main: code })} accessibilityLabel={`תפקיד עיקרי: ${positionLabel(code)}`} accessibilityState={{ selected: main === code }}>
                <View style={[row, { minHeight: 44, paddingHorizontal: 14, borderRadius: 14, alignItems: 'center', gap: 6, backgroundColor: main === code ? colors.gold : colors.surface, borderWidth: 1, borderColor: main === code ? colors.gold : colors.border }]}>
                  <Icon name={main === code ? 'star' : 'star-outline'} size={18} color={main === code ? '#3A2A00' : colors.textMuted} />
                  <Text variant="label" tone={main === code ? '#3A2A00' : 'text'}>{positionLabel(code)}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

/** Small read-only tags (the main role first, with a star). */
export function PositionTags({ positions = [], main, size = 'md' }) {
  const { colors } = useTheme();
  if (!positions.length) return null;
  const ordered = [...positions].sort((a, b) => (a === main ? -1 : b === main ? 1 : 0));
  return (
    <View style={[row, { flexWrap: 'wrap', gap: 6 }]}>
      {ordered.map((code) => (
        <View key={code} style={[row, { alignItems: 'center', gap: 4, paddingHorizontal: size === 'sm' ? 8 : 10, paddingVertical: size === 'sm' ? 2 : 4, borderRadius: 999, backgroundColor: colors.surfaceAlt }]}>
          {code === main && positions.length > 1 ? <Icon name="star" size={size === 'sm' ? 11 : 13} color={colors.goldInk} /> : null}
          <Text variant="caption" style={{ fontFamily: 'Heebo_500Medium' }}>{positionLabel(code)}</Text>
        </View>
      ))}
    </View>
  );
}

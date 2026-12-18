import React from 'react';
import { View } from 'react-native';
import { Pressable } from './Pressable';
import { Icon } from './Icon';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

// Same colour names the server stores for team shirts (first word of the nchar(10) value).
export const SHIRT_COLORS = [
  { name: 'black', label: 'שחור', hex: '#111827' },
  { name: 'blue', label: 'כחול', hex: '#2563EB' },
  { name: 'seagreen', label: 'ירוק', hex: '#2E8B57' },
  { name: 'red', label: 'אדום', hex: '#DC2626' },
  { name: 'yellow', label: 'צהוב', hex: '#FACC15' },
  { name: 'grey', label: 'אפור', hex: '#6B7280' },
  { name: 'whitesmoke', label: 'לבן', hex: '#F5F5F5' },
];
export const shirtHex = (name) => (SHIRT_COLORS.find((c) => c.name === name) || { hex: name || '#9CA3AF' }).hex;
export const shirtLabel = (name) => (SHIRT_COLORS.find((c) => c.name === name) || { label: name || '' }).label;

/** Shirt colour chooser: round swatches, the selected one shows a check mark. */
export function Swatches({ value, onChange, label }) {
  const { colors } = useTheme();
  return (
    // all 7 colours on one row: equal slots, the circle is up to 40 and shrinks on narrow phones (it used to wrap 6 + 1)
    <View style={[row, { gap: 4 }]} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {SHIRT_COLORS.map((c) => {
        const on = value === c.name;
        return (
          <Pressable key={c.name} onPress={() => onChange(c.name)} accessibilityLabel={c.label} accessibilityState={{ selected: on }}
            style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: '100%', maxWidth: 40, aspectRatio: 1, borderRadius: 20, backgroundColor: c.hex, borderWidth: on ? 3 : 1, borderColor: on ? colors.link : colors.border, alignItems: 'center', justifyContent: 'center' }}>
              {on ? <Icon name="checkmark" size={22} color={c.name === 'yellow' || c.name === 'whitesmoke' ? '#111827' : '#FFFFFF'} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

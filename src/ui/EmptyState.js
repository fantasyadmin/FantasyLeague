import React from 'react';
import { View } from 'react-native';
import { Text } from './Text';
import { Icon } from './Icon';
import { Button } from './Button';
import { useTheme } from '../theme/ThemeProvider';

/** Empty or error state: says what is going on and offers the next step. */
export function EmptyState({ icon = 'football-outline', title, message, actionLabel, onAction, tone }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 40, paddingHorizontal: 24, gap: 12 }}>
      <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={40} tone={tone || 'muted'} />
      </View>
      <Text variant="heading" center>{title}</Text>
      {message ? <Text tone="muted" center>{message}</Text> : null}
      {actionLabel ? <Button title={actionLabel} onPress={onAction} variant="secondary" small style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

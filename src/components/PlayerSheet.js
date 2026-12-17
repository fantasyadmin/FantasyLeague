import React from 'react';
import { View } from 'react-native';
import { Avatar, Sheet, Stat, Text } from '../ui';
import { PositionTags } from './PositionPicker';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** "ביצועי שחקן" - the player's statistics in a bottom sheet. */
export default function PlayerSheet({ player, onClose }) {
  const { colors } = useTheme();
  const p = player || {};
  const stats = [
    ['משחקים ששיחק', p.games_played], ['נצחונות', p.total_wins], ['שערים', p.total_goals_scored],
    ['בישולים', p.total_assists], ['החמצות עונשין', p.total_pen_missed], ['שערים שספג', p.total_goals_recieved],
  ];
  return (
    <Sheet visible={!!player} onClose={onClose} title={`ביצועי שחקן ${p.nickname || ''}`}>
      <View style={[row, { alignItems: 'center', gap: 14 }]}>
        <Avatar name={p.nickname} picture={p.picture} size={64} />
        <View>
          <Text variant="number" tone="primary">{p.player_score ?? 0}</Text>
          <Text variant="caption" tone="muted">מחיר השחקן</Text>
        </View>
      </View>
      {(p.positions || []).length ? (
        <View style={{ gap: 6 }}>
          <Text variant="label" tone="muted">אוהב לשחק</Text>
          <PositionTags positions={p.positions} main={p.main_position} />
        </View>
      ) : null}
      <View style={[row, { flexWrap: 'wrap', gap: 12 }]}>
        {stats.map(([label, value]) => (
          <View key={label} style={{ width: '31%', flexGrow: 1, backgroundColor: colors.surfaceAlt, borderRadius: 14, paddingVertical: 14 }}>
            <Stat value={value ?? 0} label={label} />
          </View>
        ))}
      </View>
      {!p.games_played ? <Text tone="muted" center>אין נתונים עדיין — השחקן טרם שיחק משחק מאושר.</Text> : null}
    </Sheet>
  );
}

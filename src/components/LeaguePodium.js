import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Avatar, Icon, Pressable, Text } from '../ui';
import { brand } from '../theme/tokens';
import { row } from '../theme/rtl';

const MEDALS = ['#F2B632', '#B8C2CC', '#D08C4E'];
const HEIGHTS = [126, 98, 80];

function Step({ entry, rank, onPress, mine }) {
  const color = MEDALS[rank - 1];
  const name = entry.owner ? entry.owner.nickname : 'שחקן';
  return (
    <Animated.View entering={FadeInUp.delay(rank === 1 ? 260 : rank === 2 ? 120 : 0).duration(420)} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
      <Pressable onPress={() => onPress(entry)} accessibilityLabel={`מקום ${rank}, ${name}, ${entry.team_points} נקודות`} style={{ alignItems: 'center', width: '100%' }}>
        {rank === 1 ? <Icon name="trophy" size={22} color={color} style={{ marginBottom: 4 }} /> : null}
        <Avatar name={name} picture={entry.owner && entry.owner.picture} size={rank === 1 ? 64 : 52} ring={color} />
        <Text variant="label" tone="onHeader" numberOfLines={1} style={{ marginTop: 6, maxWidth: '92%' }}>{name}</Text>
        <View style={{ marginTop: 8, width: '100%', height: HEIGHTS[rank - 1], borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: mine ? 'rgba(242,182,50,0.28)' : 'rgba(255,255,255,0.10)', borderTopWidth: 3, borderColor: color, alignItems: 'center', paddingTop: 8 }}>
          <Text variant="number" tone="onHeader" style={{ fontSize: rank === 1 ? 28 : 22, lineHeight: rank === 1 ? 34 : 28 }}>{entry.team_points}</Text>
          <Text variant="caption" tone="onHeaderMuted">נקודות</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

/** Top three of the league on a podium (2 · 1 · 3), shown above the full table. */
export default function LeaguePodium({ rows, onPress, myId }) {
  const [first, second, third] = rows;
  return (
    <View style={{ backgroundColor: brand.navy, borderRadius: 24, paddingHorizontal: 12, paddingTop: 16, overflow: 'hidden' }}>
      <View style={[row, { alignItems: 'flex-end', gap: 8 }]}>
        {second ? <Step entry={second} rank={2} onPress={onPress} mine={second.user_id === myId} /> : <View style={{ flex: 1 }} />}
        <Step entry={first} rank={1} onPress={onPress} mine={first.user_id === myId} />
        {third ? <Step entry={third} rank={3} onPress={onPress} mine={third.user_id === myId} /> : <View style={{ flex: 1 }} />}
      </View>
    </View>
  );
}

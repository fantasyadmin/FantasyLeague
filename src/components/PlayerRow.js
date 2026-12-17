import React from 'react';
import { View } from 'react-native';
import { Avatar, ListRow, Text, Icon, Badge } from '../ui';
import { row } from '../theme/rtl';
import { gamesLabel } from '../lib/format';

/** A player in any list: picture, name, price (the player's "ציון שחקן") and optional trailing content. */
export default function PlayerRow({ player, onPress, trailing, selected, chevron, subtitle, priceLabel = 'מחיר', showPrice = true }) {
  const price = player.player_score ?? player.price;
  return (
    <ListRow
      onPress={onPress}
      highlight={selected}
      chevron={chevron}
      accessibilityLabel={`${player.nickname}${showPrice ? `, ${priceLabel} ${price}` : ''}`}
      leading={<Avatar name={player.nickname} picture={player.picture} size={44} ring={selected ? '#2554C7' : undefined} />}
      title={player.nickname}
      subtitle={subtitle ?? (player.games_played ? gamesLabel(player.games_played) : 'עדיין לא שיחק')}
      trailing={
        <View style={[row, { alignItems: 'center', gap: 10 }]}>
          {trailing}
          {showPrice ? (
            <View style={{ alignItems: 'center', minWidth: 44 }}>
              <Text variant="number" tone="primary">{price}</Text>
              <Text variant="caption" tone="muted">{priceLabel}</Text>
            </View>
          ) : null}
        </View>
      }
    />
  );
}

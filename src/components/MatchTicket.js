import React from 'react';
import { View } from 'react-native';
import { Pressable, Text, Icon, Pitch } from '../ui';
import { shirtHex, shirtLabel } from '../ui/Swatches';
import { longDate, matchDate, timeText, untilText } from '../lib/format';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/**
 * The matchday ticket - the signature element of the app: the next match as a ticket with a perforated edge,
 * the two shirt colours and a countdown. Without a match it invites the player to schedule one.
 */
export default function MatchTicket({ match, onPress, isManager, onCreate }) {
  const { colors, shadow } = useTheme();
  const at = matchDate(match);
  return (
    <Pressable onPress={match ? onPress : onCreate} accessibilityLabel={match ? 'פרטי משחק הצ\'כונה הבא' : 'קבע משחק חדש'} scaleTo={0.985}>
      <View style={[shadow.raised, { borderRadius: 24, backgroundColor: colors.header, overflow: 'hidden' }]}>
        <Pitch width={420} height={170} style={{ position: 'absolute', top: 0, right: -20 }} opacity={0.1} />
        {match ? (
          <View style={{ padding: 20, gap: 14 }}>
            <View style={[row, { justifyContent: 'space-between', alignItems: 'center' }]}>
              <Text variant="label" tone="onHeaderMuted">משחק הצ'כונה הבא</Text>
              <View style={{ backgroundColor: colors.action, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 }}>
                <Text variant="caption" tone={colors.onAction} style={{ fontFamily: 'Heebo_700Bold' }}>{untilText(at)}</Text>
              </View>
            </View>
            <View style={[row, { alignItems: 'flex-end', justifyContent: 'space-between' }]}>
              <View style={{ gap: 2 }}>
                <Text variant="title" tone="onHeader">{longDate(at)}</Text>
                <Text variant="numberLg" tone="onHeader">{timeText(at)}</Text>
              </View>
              <View style={{ gap: 6, alignItems: 'center' }}>
                <View style={[row, { gap: 8 }]}>
                  {[match.color1, match.color2].map((c, i) => (
                    <View key={i} style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: shirtHex(c), borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' }} accessibilityLabel={`צבע קבוצה ${i + 1}: ${shirtLabel(c)}`} />
                  ))}
                </View>
                <Text variant="caption" tone="onHeaderMuted">צבעי הקבוצות</Text>
              </View>
            </View>
            {/* perforation */}
            <View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.25)' }} />
            <View style={[row, { alignItems: 'center', justifyContent: 'space-between' }]}>
              <Text variant="label" tone="onHeaderMuted">מה ללבוש, לאן לבוא ועוד</Text>
              <Icon name="chevron-back" size={20} color="#FFFFFF" />
            </View>
          </View>
        ) : (
          <View style={{ padding: 20, gap: 8, alignItems: 'center' }}>
            <Icon name="calendar-outline" size={32} color="#FFFFFF" />
            <Text variant="heading" tone="onHeader" center>עדיין לא קבעתם משחק</Text>
            <Text tone="onHeaderMuted" center>{isManager ? 'לחצו כאן כדי לקבוע את משחק הצ\'כונה הבא' : 'נווטו למסך "משחק חדש" והזמינו את החבר\'ה!'}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

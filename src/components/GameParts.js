import React from 'react';
import { View } from 'react-native';
import { Avatar, Icon, Pressable, Text } from '../ui';
import { positionLabel } from '../lib/positions';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

export const minuteOf = (e) => `${Math.floor((e.game_second || 0) / 60) + 1}'`;

export function eventLine(e) {
  const who = e.nickname || '';
  switch (e.type) {
    case 'goal': return { icon: 'football', tone: 'success', text: `גול · ${who}${e.assist_nickname ? ` (בישל ${e.assist_nickname})` : ''}` };
    case 'own_goal': return { icon: 'football-outline', tone: 'danger', text: `שער עצמי · ${who}` };
    case 'pen_missed': return { icon: 'close-circle-outline', tone: 'danger', text: `פנדל הוחמץ · ${who}` };
    case 'gk_change': return { icon: 'hand-left-outline', tone: 'muted', text: `שוער חדש · ${who}` };
    case 'last_minute': return { icon: 'timer-outline', tone: 'muted', text: 'הוכרזה דקה אחרונה' };
    case 'last_attack': return { icon: 'flash-outline', tone: 'muted', text: 'הוכרזה התקפה אחרונה' };
    case 'pause': return { icon: 'pause-circle-outline', tone: 'muted', text: 'המשחק נעצר' };
    case 'resume': return { icon: 'play-circle-outline', tone: 'muted', text: 'המשחק חודש' };
    case 'extend': return { icon: 'add-circle-outline', tone: 'muted', text: 'נוספו דקות' };
    case 'finish': return { icon: 'flag-outline', tone: 'muted', text: 'שריקת סיום' };
    default: return { icon: 'ellipse-outline', tone: 'muted', text: e.type };
  }
}

/** One row of the game timeline. Cancelled events stay visible, struck through. */
export function EventRow({ e, onVoid }) {
  const { colors } = useTheme();
  const l = eventLine(e);
  const scoring = e.type === 'goal' || e.type === 'own_goal' || e.type === 'pen_missed';
  return (
    <View style={[row, { alignItems: 'center', gap: 10, minHeight: 40, opacity: e.voided ? 0.45 : 1 }]}>
      <Text variant="number" tone="muted" style={{ width: 34, fontSize: 14, lineHeight: 20 }}>{minuteOf(e)}</Text>
      <Icon name={l.icon} size={18} tone={l.tone} />
      <Text variant={scoring ? 'bodyStrong' : 'body'} tone={scoring ? 'text' : 'muted'} style={[{ flex: 1 }, e.voided && { textDecorationLine: 'line-through' }]}>{l.text}{e.pending ? '  ·  ממתין לשליחה' : ''}{e.after_end ? '  ·  תוקן אחרי הסיום' : ''}</Text>
      {scoring && onVoid ? (
        <Pressable onPress={() => onVoid(e)} accessibilityLabel={e.voided ? 'שחזר אירוע' : 'בטל אירוע'} hitSlop={8}>
          <View style={{ minHeight: 36, paddingHorizontal: 10, borderRadius: 12, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
            <Text variant="caption" tone="link">{e.voided ? 'שחזר' : 'בטל'}</Text>
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

/** A player on the pitch: avatar, name, goalkeeper glove, goals scored so far. Tappable for the scorekeeper. */
export function PlayerTile({ player, goals = 0, isGk, onPress }) {
  const { colors } = useTheme();
  const body = (
    <View style={[row, { alignItems: 'center', gap: 8, minHeight: 56, paddingHorizontal: 10, borderRadius: 16, backgroundColor: colors.surface, borderWidth: 1, borderColor: isGk ? colors.gold : colors.border }]}>
      <Avatar name={player.nickname} picture={player.picture} size={36} />
      <View style={{ flex: 1 }}>
        <Text variant="label" numberOfLines={1}>{player.nickname}</Text>
        {player.main_position ? <Text variant="caption" tone="muted" numberOfLines={1}>{positionLabel(player.main_position)}</Text> : null}
      </View>
      {isGk ? <Icon name="hand-left" size={16} color={colors.goldInk} /> : null}
      {goals > 0 ? (
        <View style={[row, { alignItems: 'center', gap: 2 }]}>
          <Icon name="football" size={14} tone="success" />
          <Text variant="number" tone="success" style={{ fontSize: 15, lineHeight: 20 }}>{goals}</Text>
        </View>
      ) : null}
    </View>
  );
  if (!onPress) return body;
  return <Pressable onPress={onPress} accessibilityLabel={`${player.nickname}, הוסף אירוע`}>{body}</Pressable>;
}

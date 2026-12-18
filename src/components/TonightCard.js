import React from 'react';
import { View } from 'react-native';
import { Badge, Button, Icon, Pressable, Text } from '../ui';
import { useSession } from '../state/session';
import { useGameState, useTonightMatch } from '../hooks/data';
import { mmss, useGameClock } from '../lib/liveGame';
import { teamLook } from '../lib/teams';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** The matchday card on the home screen: a live game, "your turn to keep score", or the next step for the manager. */
export default function TonightCard({ navigation }) {
  const { league } = useSession();
  const { colors, shadow } = useTheme();
  const { match } = useTonightMatch(league.id);
  const q = useGameState(match && match.match_id);
  const st = q.data;
  const game = st && st.game;
  const clock = useGameClock(game && (game.status === 'live' || game.status === 'paused') ? game : null, q.dataUpdatedAt);
  if (!match || !st) return null;

  if (game && (game.status === 'live' || game.status === 'paused')) {
    const a = teamLook(game.team_a, match), b = teamLook(game.team_b, match);
    return (
      <Pressable onPress={() => navigation.navigate('LiveGame')} accessibilityLabel="משחק חי, פתח" scaleTo={0.985}>
        <View style={[shadow.raised, { borderRadius: 24, backgroundColor: '#B3321C', padding: 18, gap: 10 }]}>
          <View style={[row, { alignItems: 'center', justifyContent: 'space-between' }]}>
            <Badge tone="danger" icon="radio-button-on" label={game.status === 'paused' ? 'המשחק נעצר' : 'משחק חי עכשיו'} />
            <Text variant="numberLg" tone="#FFFFFF" style={{ fontSize: 26, lineHeight: 32 }}>{mmss(Math.max(0, clock ? clock.remaining : 0))}</Text>
          </View>
          <View style={[row, { alignItems: 'center', justifyContent: 'space-around' }]}>
            <View style={{ alignItems: 'center', gap: 4 }}><View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: a.hex, borderWidth: 2, borderColor: '#FFFFFF' }} /><Text variant="caption" tone="#FFE3DC">{a.name}</Text></View>
            <Text variant="display" tone="#FFFFFF" style={{ fontSize: 52, lineHeight: 60 }}>{game.score_a} : {game.score_b}</Text>
            <View style={{ alignItems: 'center', gap: 4 }}><View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: b.hex, borderWidth: 2, borderColor: '#FFFFFF' }} /><Text variant="caption" tone="#FFE3DC">{b.name}</Text></View>
          </View>
          <Text variant="caption" tone="#FFE3DC" center>{game.i_am_scorekeeper ? 'אתה המתעד. הקש להזנת שערים' : 'הקש לצפייה בזמן אמת'}</Text>
        </View>
      </Pressable>
    );
  }

  if (st.can_start) {
    return (
      <View style={[shadow.card, { borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.gold, padding: 18, gap: 10 }]}>
        <View style={[row, { alignItems: 'center', gap: 10 }]}>
          <Icon name="clipboard-outline" size={26} tone="primary" />
          <View style={{ flex: 1 }}>
            <Text variant="heading">אתה המתעד התורן</Text>
            <Text variant="caption" tone="muted">{st.games_played ? `משחק ${st.games_played + 1} בערב` : 'הקבוצות פורסמו ומחכות לשריקה'}</Text>
          </View>
        </View>
        <Button title="הכנה למשחק" icon="play" variant="success" onPress={() => navigation.navigate('GameSetup')} />
      </View>
    );
  }

  if (st.phase === 'review') {
    return (
      <Pressable onPress={() => navigation.navigate('LiveGame')} accessibilityLabel="סיכום משחק">
        <View style={[shadow.card, { borderRadius: 24, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 6 }]}>
          <View style={[row, { alignItems: 'center', gap: 10 }]}>
            <Icon name="flag-outline" size={24} tone="primary" />
            <Text variant="heading" style={{ flex: 1 }}>המשחק הסתיים {game.score_a}:{game.score_b}</Text>
            <Icon name="chevron-back" size={20} tone="muted" />
          </View>
          <Text variant="caption" tone="muted">{st.my_scorekeeper_team != null || league.isManager ? 'אפשר לשלוח את התוצאות לאישור המנהל' : 'המתעד ישלח את התוצאות לאישור'}</Text>
        </View>
      </Pressable>
    );
  }

  if (league.isManager && st.published && st.team_count >= 2 && st.scorekeepers.length < (st.team_count === 2 ? 1 : st.team_count) && st.phase === 'none') {
    return (
      <Pressable onPress={() => navigation.navigate('TeamSplit')} accessibilityLabel="בחר מתעדים">
        <View style={[shadow.card, { borderRadius: 24, backgroundColor: colors.warningBg, padding: 16, gap: 6 }]}>
          <View style={[row, { alignItems: 'center', gap: 10 }]}>
            <Icon name="clipboard-outline" size={24} tone="primary" />
            <Text variant="heading" style={{ flex: 1 }}>בחר מתעד לכל קבוצה</Text>
            <Icon name="chevron-back" size={20} tone="muted" />
          </View>
          <Text variant="caption" tone="muted">המתעד מתחיל את המשחק ומעדכן שערים ובישולים בזמן אמת.</Text>
        </View>
      </Pressable>
    );
  }
  return null;
}

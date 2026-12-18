import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Badge, Button, Card, EmptyState, Icon, Pressable, Screen, SkeletonList, Text, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useGameState, useTonightMatch } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { teamLook } from '../../lib/teams';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

const LENGTHS = [10, 12, 15, 20, 25, 30];

export const WHY_NOT = {
  no_teams: 'עדיין לא חילקו את השחקנים לקבוצות. מנהל הליגה מחלק במסך "חלוקה לקבוצות".',
  not_published: 'הקבוצות עוד לא פורסמו. מנהל הליגה צריך לפרסם אותן.',
  not_scorekeeper: 'רק מתעד שנבחר על ידי מנהל הליגה יכול להתחיל משחק.',
  not_turn: 'עכשיו לא התור של הקבוצה שלך לתעד. המתעד של הקבוצה הממתינה מתחיל את המשחק.',
  game_in_progress: 'יש כבר משחק פעיל.',
  submitted: 'התוצאות של הערב כבר נשלחו לאישור המנהל.',
};

/** The scorekeeper of the waiting team picks the goalkeepers and the length, then starts the game. */
export default function GameSetup({ navigation }) {
  const { league } = useSession();
  const { colors } = useTheme();
  const toast = useToast();
  const qc = useQueryClient();
  const { match } = useTonightMatch(league.id);
  const q = useGameState(match && match.match_id);
  const st = q.data;
  const teams = st && st.teams ? st.teams : [];
  const mine = st ? st.my_scorekeeper_team : null;

  const [pair, setPair] = useState(null);
  const [gk, setGk] = useState({});
  const [minutes, setMinutes] = useState(null);
  const [busy, setBusy] = useState(false);

  // who plays: the suggestion, unless the scorekeeper's own team is in it
  const suggested = useMemo(() => {
    if (!st || !st.team_count) return null;
    const others = Array.from({ length: st.team_count }, (_, i) => i + 1).filter((n) => n !== mine);
    const n = st.next;
    if (n && n.team_a !== mine && n.team_b !== mine) return [n.team_a, n.team_b];
    return others.slice(0, 2);
  }, [st, mine]);
  useEffect(() => { if (suggested && !pair) setPair(suggested); }, [suggested, pair]);
  useEffect(() => { if (st && minutes == null) setMinutes(st.default_minutes || 20); }, [st, minutes]);

  const players = (n) => (teams.find((t) => t.team_no === n) || { players: [] }).players;
  useEffect(() => {
    if (!pair) return;
    setGk((g) => {
      const next = { ...g };
      pair.forEach((n) => {
        const list = players(n);
        if (!next[n] || !list.some((p) => p.user_id === next[n])) {
          const keeper = list.find((p) => p.main_position === 'GK') || list.find((p) => (p.positions || []).includes('GK'));
          next[n] = keeper ? keeper.user_id : null;
        }
      });
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pair, st && st.teams]);

  const start = async () => {
    setBusy(true);
    try {
      const state = await api.gameStart({ match_id: match.match_id, team_a: pair[0], team_b: pair[1], gk_a: gk[pair[0]] || undefined, gk_b: gk[pair[1]] || undefined, duration_min: minutes });
      qc.setQueryData(['game', match.match_id], state);
      navigation.replace('LiveGame');
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const pickTeam = (n) => {
    if (n === mine) return;
    const [a, b] = pair;
    if (n === a || n === b) return;
    setPair([b, n]);
  };

  return (
    <Screen title="הכנה למשחק" subtitle={match ? `משחק מספר ${st ? st.games_played + 1 : ''}` : undefined}>
      {q.isLoading || !st ? <SkeletonList rows={3} height={110} /> : !st.can_start ? (
        <EmptyState icon="lock-closed-outline" title="עדיין אי אפשר להתחיל" message={WHY_NOT[st.why_not] || 'אי אפשר להתחיל משחק כרגע.'} actionLabel="חזרה" onAction={() => navigation.goBack()} />
      ) : pair ? (
        <>
          <Card style={{ gap: 12 }}>
            <Text variant="heading">מי משחק?</Text>
            <View style={[row, { alignItems: 'center', justifyContent: 'space-around' }]}>
              {pair.map((n, i) => {
                const look = teamLook(n, match);
                return (
                  <React.Fragment key={n}>
                    {i === 1 ? <Text variant="title" tone="muted">נגד</Text> : null}
                    <View style={{ alignItems: 'center', gap: 6 }}>
                      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: look.hex, borderWidth: 3, borderColor: colors.border }} />
                      <Text variant="bodyStrong">קבוצה {look.name}</Text>
                      <Text variant="caption" tone="muted">{players(n).length} שחקנים</Text>
                    </View>
                  </React.Fragment>
                );
              })}
            </View>
            {st.team_count > 3 ? (
              <View style={{ gap: 8 }}>
                <Text variant="label" tone="muted">החלף קבוצה</Text>
                <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
                  {Array.from({ length: st.team_count }, (_, i) => i + 1).filter((n) => n !== mine).map((n) => (
                    <Pressable key={n} onPress={() => pickTeam(n)} accessibilityLabel={`קבוצה ${teamLook(n, match).name}`}>
                      <View style={[row, { minHeight: 44, paddingHorizontal: 12, borderRadius: 14, alignItems: 'center', gap: 8, backgroundColor: pair.includes(n) ? colors.primary : colors.surfaceAlt }]}>
                        <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: teamLook(n, match).hex }} />
                        <Text variant="label" tone={pair.includes(n) ? 'onPrimary' : 'text'}>{teamLook(n, match).name}</Text>
                      </View>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : (
              <Badge icon="information-circle-outline" label={st.team_count === 2 ? 'שתי הקבוצות משחקות' : 'הקבוצה השלישית ממתינה, אתה מתעד'} />
            )}
          </Card>

          <Card style={{ gap: 14 }}>
            <Text variant="heading">מי השוער בכל קבוצה?</Text>
            {pair.map((n) => (
              <View key={n} style={{ gap: 8 }}>
                <View style={[row, { alignItems: 'center', gap: 8 }]}>
                  <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: teamLook(n, match).hex }} />
                  <Text variant="label">קבוצה {teamLook(n, match).name}</Text>
                </View>
                <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
                  {players(n).map((p) => {
                    const on = gk[n] === p.user_id;
                    return (
                      <Pressable key={p.user_id} onPress={() => setGk((g) => ({ ...g, [n]: on ? null : p.user_id }))} accessibilityLabel={`${p.nickname}${on ? ', שוער' : ''}`} accessibilityState={{ selected: on }}>
                        <View style={[row, { minHeight: 44, paddingHorizontal: 10, borderRadius: 14, alignItems: 'center', gap: 8, backgroundColor: on ? colors.gold : colors.surfaceAlt }]}>
                          <Avatar name={p.nickname} picture={p.picture} size={26} />
                          <Text variant="label" tone={on ? '#3A2A00' : 'text'}>{p.nickname}</Text>
                          {on ? <Icon name="hand-left" size={16} color="#3A2A00" /> : null}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
            <Text variant="caption" tone="muted">אפשר להתחיל בלי שוער קבוע. שערים שנספגו נרשמים לשוער שנבחר.</Text>
          </Card>

          <Card style={{ gap: 10 }}>
            <Text variant="heading">אורך המשחק</Text>
            <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
              {[...new Set([...LENGTHS, st.default_minutes])].sort((a, b) => a - b).map((m) => (
                <Pressable key={m} onPress={() => setMinutes(m)} accessibilityLabel={`${m} דקות`} accessibilityState={{ selected: minutes === m }}>
                  <View style={{ minWidth: 56, minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, backgroundColor: minutes === m ? colors.primary : colors.surfaceAlt }}>
                    <Text variant="bodyStrong" tone={minutes === m ? 'onPrimary' : 'text'}>{m}'</Text>
                  </View>
                </Pressable>
              ))}
            </View>
            <Text variant="caption" tone="muted">ברירת המחדל נקבעת על ידי מנהל הליגה ({st.default_minutes} דקות).</Text>
          </Card>

          <Button title="שריקת פתיחה" icon="play" variant="success" loading={busy} onPress={start} />
        </>
      ) : null}
    </Screen>
  );
}

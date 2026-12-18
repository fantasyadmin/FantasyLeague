import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { Avatar, Badge, Button, Card, EmptyState, Icon, Pressable, Screen, Sheet, SkeletonList, Text, useConfirm, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useGameState, useInvalidateGame, useTonightMatch } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { mmss, mmssUp, sendGameEvent, useGameClock, usePendingEvents } from '../../lib/liveGame';
import { teamLook } from '../../lib/teams';
import { EventRow, PlayerTile } from '../../components/GameParts';
import { WHY_NOT } from './GameSetup';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;

function KeepAwake() {
  useEffect(() => {
    activateKeepAwakeAsync('live-game').catch(() => {});
    return () => { try { Promise.resolve(deactivateKeepAwake('live-game')).catch(() => {}); } catch (e) { /* ignore */ } };
  }, []);
  return null;
}

/** The new event shown at once, before the server confirms it (the pitch has bad signal). */
function withLocalEvent(st, body, names) {
  const g = st.game;
  const ev = { event_id: -Date.now(), seq: 1e9, type: body.type, team_no: body.team_no, user_id: body.user_id, nickname: names[body.user_id], assist_user_id: body.assist_user_id || null, assist_nickname: names[body.assist_user_id] || null, game_second: body.game_second, voided: false, client_event_id: body.client_event_id, pending: true };
  let { score_a: a, score_b: b } = g;
  if (body.type === 'goal') { if (body.team_no === g.team_a) a++; else b++; }
  if (body.type === 'own_goal') { if (body.team_no === g.team_a) b++; else a++; }
  return { ...st, game: { ...g, score_a: a, score_b: b, events: [...g.events, ev] } };
}

function ScoreBoard({ game, clock, match }) {
  const { colors } = useTheme();
  const a = teamLook(game.team_a, match), b = teamLook(game.team_b, match);
  const finished = game.status === 'finished';
  const remaining = clock ? clock.remaining : 0;
  const over = !finished && remaining <= 0;
  const progress = finished ? 1 : clock ? Math.min(1, Math.max(0, clock.elapsed / clock.total)) : 0;
  const lastMin = !finished && remaining > 0 && remaining <= 60000;
  const bar = over ? colors.danger : lastMin ? colors.action : colors.gold;
  const team = (look, score, label) => (
    <View style={{ flex: 1, alignItems: 'center', gap: 4 }} accessibilityLabel={`קבוצה ${look.name}: ${score}`}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: look.hex, borderWidth: 2, borderColor: 'rgba(255,255,255,0.75)' }} />
      <Text variant="caption" tone="onHeaderMuted" numberOfLines={1}>{label}</Text>
      <Text variant="display" tone="onHeader" style={{ fontSize: 60, lineHeight: 68 }}>{score}</Text>
    </View>
  );
  return (
    <View style={{ backgroundColor: colors.header, borderRadius: 24, padding: 16, gap: 12, overflow: 'hidden' }}>
      <View style={[row, { alignItems: 'center' }]}>
        {team(a, game.score_a, a.name)}
        <View style={{ alignItems: 'center', minWidth: 118, gap: 2 }}>
          <Text variant="numberLg" tone={over ? '#FF8A7D' : 'onHeader'} style={{ fontSize: 38, lineHeight: 46 }} accessibilityLabel={`נשארו ${mmss(Math.max(0, remaining))}`}>
            {finished ? 'סיום' : over ? `+${mmssUp(-remaining)}` : mmss(remaining)}
          </Text>
          <Text variant="caption" tone="onHeaderMuted">{finished ? `משחק ${game.game_no}` : game.status === 'paused' ? 'המשחק נעצר' : `מתוך ${game.duration_min} דקות`}</Text>
        </View>
        {team(b, game.score_b, b.name)}
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.15)', overflow: 'hidden' }}>
        <View style={{ height: 6, width: `${progress * 100}%`, backgroundColor: bar, borderRadius: 3 }} />
      </View>
    </View>
  );
}

export default function LiveGame({ navigation }) {
  const { league } = useSession();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const confirm = useConfirm();
  const qc = useQueryClient();
  const invalidate = useInvalidateGame();
  const { match, loading } = useTonightMatch(league.id);
  const mid = match && match.match_id;
  const q = useGameState(mid);
  const st = q.data;
  const game = st && st.game;
  const live = !!game && (game.status === 'live' || game.status === 'paused');
  const clock = useGameClock(game, q.dataUpdatedAt);
  const waiting = usePendingEvents();
  const mine = !!game && game.i_am_scorekeeper;
  const put = (s) => qc.setQueryData(['game', mid], s);

  const [sheet, setSheet] = useState(null);   // { player, team, step }
  const [menu, setMenu] = useState(false);
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);

  const teamsByNo = useMemo(() => { const o = {}; ((st && st.teams) || []).forEach((t) => { o[t.team_no] = t.players; }); return o; }, [st]);
  const names = useMemo(() => { const o = {}; Object.values(teamsByNo).flat().forEach((p) => { o[p.user_id] = p.nickname; }); return o; }, [teamsByNo]);

  const events = game ? game.events : [];
  const goalsBy = useMemo(() => { const o = {}; events.filter((e) => e.type === 'goal' && !e.voided).forEach((e) => { o[e.user_id] = (o[e.user_id] || 0) + 1; }); return o; }, [events]);
  const gkNow = useMemo(() => {
    if (!game) return {};
    const o = { [game.team_a]: game.gk_a, [game.team_b]: game.gk_b };
    events.filter((e) => e.type === 'gk_change' && !e.voided).forEach((e) => { o[e.team_no] = e.user_id; });
    return o;
  }, [game, events]);

  const ctl = async (action, extra) => {
    setBusy(true);
    try { put(await api.gameControl(game.game_id, action, extra)); } catch (e) { toast.error(e.message); q.refetch(); } finally { setBusy(false); }
  };

  const addEvent = async (type, player, team, assist) => {
    const body = { game_id: game.game_id, client_event_id: uid(), type, team_no: team, user_id: player.user_id, assist_user_id: assist ? assist.user_id : undefined, game_second: Math.floor((clock ? clock.elapsed : game.elapsed_ms) / 1000) };
    setSheet(null);
    Haptics.notificationAsync(type === 'goal' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning).catch(() => {});
    put(withLocalEvent(st, { ...body, assist_user_id: assist ? assist.user_id : null }, names));
    try {
      const res = await sendGameEvent(body, put);
      if (res && res.queued) toast.show('אין קליטה. האירוע נשמר ויישלח אוטומטית.');
      else if (res) put(res);
    } catch (e) { toast.error(e.message); q.refetch(); }
  };

  const voidEvent = async (e) => {
    if (e.pending) { toast.show('האירוע עוד לא נשלח. נסה שוב בעוד רגע.'); return; }
    try { put(await api.gameEvent({ game_id: game.game_id, event_id: e.event_id, void: !e.voided })); toast.show(e.voided ? 'האירוע שוחזר' : 'האירוע בוטל'); } catch (x) { toast.error(x.message); }
  };

  const finish = async () => {
    const ok = await confirm({ title: 'לסיים את המשחק?', message: `התוצאה כרגע ${game.score_a}:${game.score_b}. אפשר לתקן אירועים גם אחרי הסיום, עד שתשלחו לאישור.`, confirmText: 'סיים משחק' });
    if (ok) { await ctl('finish'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
  };

  const submit = async () => {
    const ok = await confirm({ title: 'לשלוח את התוצאות לאישור?', message: 'הנתונים של כל המשחקים בערב יישלחו למנהל הליגה, והוא יאשר אותם לשחקנים. אחרי השליחה אי אפשר לשנות.', confirmText: 'שלח לאישור' });
    if (!ok) return;
    setBusy(true);
    try {
      const r = await api.gameSubmit(mid);
      await invalidate();
      toast.success(`התוצאות נשלחו לאישור (${r.created + r.updated} שחקנים)`);
      navigation.navigate('Tabs', { screen: 'Home' });
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const lastScoring = [...events].reverse().find((e) => !e.voided && (e.type === 'goal' || e.type === 'own_goal' || e.type === 'pen_missed'));
  const finished = !!game && game.status === 'finished';
  const timeline = [...events].reverse();
  const shown = all ? timeline : timeline.slice(0, 6);

  const playerList = (n) => (
    <View style={{ flex: 1, gap: 8 }}>
      {(teamsByNo[n] || []).map((p) => (
        <PlayerTile key={p.user_id} player={p} goals={goalsBy[p.user_id]} isGk={gkNow[n] === p.user_id}
          onPress={mine && live ? () => setSheet({ player: p, team: n, step: 'type' }) : undefined} />
      ))}
    </View>
  );

  const title = finished ? 'סיכום משחק' : 'משחק חי';
  return (
    <Screen title={title} subtitle={game ? `משחק ${game.game_no}${mine ? ' · אתה המתעד' : game.scorekeeper ? ` · מתעד: ${game.scorekeeper.nickname}` : ''}` : undefined} scroll={false}
      right={mine && live ? (
        <Pressable onPress={() => setMenu(true)} accessibilityLabel="עוד אפשרויות" hitSlop={8}>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="ellipsis-horizontal" size={24} color={colors.onHeader} />
          </View>
        </Pressable>
      ) : null}>
      {live && game.status === 'live' ? <KeepAwake /> : null}
      {loading || (q.isLoading && !st) ? <SkeletonList rows={3} height={120} /> : !match ? (
        <EmptyState icon="calendar-outline" title="אין משחק היום" message="משחק חי זמין סביב שעת המשחק שנקבע." actionLabel="חזרה" onAction={() => navigation.goBack()} />
      ) : !st ? <SkeletonList rows={3} height={120} /> : !game ? (
        <EmptyState icon={st.phase === 'submitted' ? 'checkmark-done-outline' : 'football-outline'}
          title={st.phase === 'submitted' ? 'התוצאות נשלחו לאישור' : 'עדיין לא התחיל משחק'}
          message={st.phase === 'submitted' ? 'מנהל הליגה יאשר אותן והנקודות ייכנסו לטבלה.' : st.can_start ? 'אתה המתעד התורן. אפשר להתחיל כשהקבוצות מוכנות.' : WHY_NOT[st.why_not] || ''}
          actionLabel={st.can_start ? 'הכנה למשחק' : undefined} onAction={() => navigation.navigate('GameSetup')} />
      ) : (
        <>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
            <ScoreBoard game={game} clock={clock} match={match} />

            {mine && live && clock && clock.over ? (
              <Card style={{ backgroundColor: colors.dangerBg, borderColor: colors.danger }}>
                <View style={[row, { alignItems: 'center', gap: 10 }]}>
                  <Icon name="alarm" size={22} tone="danger" />
                  <Text variant="bodyStrong" style={{ flex: 1 }}>הזמן נגמר. סיימו את המשחק, או הוסיפו דקות מהתפריט.</Text>
                </View>
              </Card>
            ) : null}
            {waiting > 0 ? <Badge tone="warning" icon="cloud-offline-outline" label={`${waiting} אירועים ממתינים לשליחה`} /> : null}
            {!mine && live ? <Badge icon="eye-outline" label={`אתה צופה. ${game.scorekeeper && game.scorekeeper.nickname ? game.scorekeeper.nickname : 'המתעד'} מעדכן את המשחק`} /> : null}

            {live || finished ? (
              <>
                <View style={[row, { gap: 12, alignItems: 'flex-start' }]}>
                  {playerList(game.team_a)}
                  {playerList(game.team_b)}
                </View>
                {mine && live ? <Text variant="caption" tone="muted" center>הקש על שחקן כדי לרשום גול, החמצת פנדל או שער עצמי</Text> : null}
              </>
            ) : null}

            {mine && live && lastScoring ? (
              <Pressable onPress={() => voidEvent(lastScoring)} accessibilityLabel="בטל את האירוע האחרון">
                <View style={[row, { alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 14, borderRadius: 16, backgroundColor: colors.surfaceAlt }]}>
                  <Icon name="arrow-undo-outline" size={20} tone="link" />
                  <Text style={{ flex: 1 }} numberOfLines={1}>בטל אחרון: {lastScoring.nickname}</Text>
                </View>
              </Pressable>
            ) : null}

            <Card style={{ gap: 4 }}>
              <Text variant="heading">מה קרה במשחק</Text>
              {timeline.length === 0 ? <Text tone="muted">עדיין לא נרשמו אירועים.</Text> : null}
              {shown.map((e) => <EventRow key={`${e.event_id}-${e.client_event_id}`} e={e} onVoid={(mine && (live || finished)) ? voidEvent : undefined} />)}
              {timeline.length > 6 ? <Button title={all ? 'הצג פחות' : `הצג הכל (${timeline.length})`} variant="ghost" small onPress={() => setAll((v) => !v)} /> : null}
            </Card>

            {finished ? <Summary st={st} game={game} events={events} names={names} match={match} /> : null}
          </ScrollView>

          {mine && live ? (
            <View style={[row, { gap: 12, paddingBottom: Math.max(insets.bottom, 12) }]}>
              <Button title={game.status === 'live' ? 'עצור' : 'המשך'} icon={game.status === 'live' ? 'pause' : 'play'} variant={game.status === 'live' ? 'soft' : 'success'} loading={busy} onPress={() => ctl(game.status === 'live' ? 'pause' : 'resume')} style={{ flex: 1 }} />
              <Button title="סיים משחק" icon="flag" variant={clock && clock.over ? 'primary' : 'secondary'} disabled={busy} onPress={finish} style={{ flex: 1.4 }} />
            </View>
          ) : null}
          {finished ? (
            <View style={{ gap: 10, paddingBottom: Math.max(insets.bottom, 12) }}>
              {st.can_start ? <Button title="למשחק הבא" icon="play-forward" variant="success" onPress={() => navigation.navigate('GameSetup')} /> : null}
              {(st.my_scorekeeper_team != null || league.isManager) ? <Button title="שלח תוצאות לאישור המנהל" icon="paper-plane-outline" loading={busy} onPress={submit} variant={st.can_start ? 'soft' : 'primary'} /> : null}
            </View>
          ) : null}
        </>
      )}

      {/* what happened? */}
      <Sheet visible={!!sheet} onClose={() => setSheet(null)} title={sheet ? (sheet.step === 'assist' ? `מי בישל ל${sheet.player.nickname}?` : sheet.player.nickname) : ''}>
        {sheet && sheet.step === 'type' ? (
          <>
            <Button title="גול" icon="football" variant="success" onPress={() => setSheet({ ...sheet, step: 'assist' })} />
            <Button title="החמצת פנדל" icon="close-circle-outline" variant="soft" onPress={() => addEvent('pen_missed', sheet.player, sheet.team)} />
            <Button title="שער עצמי" icon="return-down-back-outline" variant="soft" onPress={() => addEvent('own_goal', sheet.player, sheet.team)} />
            {gkNow[sheet.team] !== sheet.player.user_id ? <Button title="הוא השוער מעכשיו" icon="hand-left-outline" variant="ghost" onPress={() => addEvent('gk_change', sheet.player, sheet.team)} /> : null}
          </>
        ) : sheet ? (
          <>
            <Button title="בלי בישול" icon="checkmark" variant="success" onPress={() => addEvent('goal', sheet.player, sheet.team)} />
            <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
              {(teamsByNo[sheet.team] || []).filter((p) => p.user_id !== sheet.player.user_id).map((p) => (
                <Pressable key={p.user_id} onPress={() => addEvent('goal', sheet.player, sheet.team, p)} accessibilityLabel={`${p.nickname} בישל`}>
                  <View style={[row, { minHeight: 52, paddingHorizontal: 12, borderRadius: 16, alignItems: 'center', gap: 8, backgroundColor: colors.surfaceAlt }]}>
                    <Avatar name={p.nickname} picture={p.picture} size={30} />
                    <Text variant="label">{p.nickname}</Text>
                  </View>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
      </Sheet>

      <Sheet visible={menu} onClose={() => setMenu(false)} title="אפשרויות משחק">
        <Text variant="label" tone="muted">הוספת זמן</Text>
        <View style={[row, { gap: 8 }]}>
          {[1, 2, 5].map((m) => <Button key={m} title={`+${m} דק'`} variant="soft" small onPress={() => { setMenu(false); ctl('extend', { minutes: m }); }} style={{ flex: 1 }} />)}
        </View>
        {league.isManager && st ? (
          <>
            <Text variant="label" tone="muted" style={{ marginTop: 8 }}>החלפת מתעד (מנהל בלבד)</Text>
            {(st.scorekeepers || []).filter((s) => game && s.user_id !== game.scorekeeper.user_id).map((s) => (
              <Button key={s.user_id} title={s.nickname} icon="swap-horizontal" variant="soft" small onPress={() => { setMenu(false); ctl('handover', { user_id: s.user_id }); }} />
            ))}
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}

/** After the whistle: result, player of the game and the evening table. */
function Summary({ st, game, events, names, match }) {
  const { colors } = useTheme();
  const stats = {};
  events.filter((e) => !e.voided).forEach((e) => {
    if (e.type === 'goal') { stats[e.user_id] = stats[e.user_id] || { g: 0, a: 0 }; stats[e.user_id].g++; if (e.assist_user_id) { stats[e.assist_user_id] = stats[e.assist_user_id] || { g: 0, a: 0 }; stats[e.assist_user_id].a++; } }
  });
  const best = Object.entries(stats).sort((x, y) => (y[1].g * 2 + y[1].a) - (x[1].g * 2 + x[1].a))[0];
  const draw = game.score_a === game.score_b;
  const winner = game.score_a > game.score_b ? game.team_a : game.team_b;
  return (
    <>
      <Card style={{ gap: 8, alignItems: 'center' }}>
        <Icon name={draw ? 'remove-circle-outline' : 'trophy'} size={34} color={colors.goldInk} />
        <Text variant="heading">{draw ? 'תיקו' : `קבוצה ${teamLook(winner, match).name} ניצחה`}</Text>
        {best ? <Text tone="muted">שחקן המשחק: {names[best[0]]} ({best[1].g === 1 ? 'שער אחד' : `${best[1].g} שערים`}, {best[1].a === 1 ? 'בישול אחד' : `${best[1].a} בישולים`})</Text> : null}
      </Card>
      {game.changed_after_end > 0 ? (
        <Card style={[row, { gap: 10, alignItems: 'center', backgroundColor: colors.warningBg }]}>
          <Icon name="create-outline" size={20} color={colors.goldInk} />
          <Text style={{ flex: 1 }}>
            {game.changed_after_end === 1 ? 'אירוע אחד שונה' : `${game.changed_after_end} אירועים שונו`} אחרי שריקת הסיום. הם מסומנים ברשימה, כדאי לבדוק לפני השליחה לאישור.
          </Text>
        </Card>
      ) : null}
      {st.standings && st.team_count >= 3 ? (
        <Card style={{ gap: 6 }}>
          <Text variant="heading">טבלת הערב</Text>
          {st.standings.map((r, i) => (
            <View key={r.team_no} style={[row, { alignItems: 'center', gap: 10, minHeight: 40 }]}>
              <Text variant="number" tone="muted" style={{ width: 20 }}>{i + 1}</Text>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: teamLook(r.team_no, match).hex }} />
              <Text style={{ flex: 1 }}>קבוצה {teamLook(r.team_no, match).name}</Text>
              <Text variant="caption" tone="muted">{r.won} נצ' מתוך {r.played}</Text>
              <Text variant="number" style={{ width: 32, textAlign: 'center' }}>{r.points}</Text>
            </View>
          ))}
        </Card>
      ) : null}
    </>
  );
}

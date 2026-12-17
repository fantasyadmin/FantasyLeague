import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Avatar, Badge, Button, Card, EmptyState, Icon, Pressable, Screen, SkeletonList, Stepper, Text, useConfirm, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useNextMatch, useRoster } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { maxTeamCount, sameTeams, suggestTeamCount, teamLook, teamTotals } from '../../lib/teams';
import ScorekeeperCard from '../../components/ScorekeeperCard';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

/**
 * Manager: split the players who CONFIRMED into teams. Pick how many teams, let the app split (balanced by player price
 * or random), then fine-tune by hand (tap a player, then tap a team or another player) and publish to everyone.
 * The roster is live: late answers appear here without leaving the screen.
 */
export default function TeamSplit() {
  const { league } = useSession();
  const { colors } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const qc = useQueryClient();
  const next = useNextMatch(league.id);
  const match = next.data;
  const q = useRoster(match && match.match_id);
  const r = q.data;

  const members = r ? r.members : [];
  const byId = useMemo(() => { const o = {}; members.forEach((m) => { o[m.user_id] = m; }); return o; }, [members]);
  const confirmed = members.filter((m) => m.status === 'yes');
  const waiting = members.filter((m) => m.status === 'none');
  const declined = members.filter((m) => m.status === 'no');
  const nConf = confirmed.length;

  const [k, setK] = useState(null);
  const [teams, setTeams] = useState([]);       // local copy: arrays of user ids
  const [dirty, setDirty] = useState(false);
  const [picked, setPicked] = useState(null);   // selected user id

  const serverTeams = useMemo(() => (r && r.split ? r.split.teams.map((t) => t.user_ids) : []), [r]);
  useEffect(() => { if (k == null && r) setK(r.split ? r.split.team_count : suggestTeamCount(nConf)); }, [r, k, nConf]);
  // Follow the server (live answers, other devices) unless the manager has unsaved edits.
  useEffect(() => {
    if (!dirty) setTeams(serverTeams.map((t) => t.filter((id) => byId[id] && byId[id].status === 'yes')));
  }, [serverTeams, dirty, byId]);

  const scoreOf = (id) => (byId[id] ? byId[id].player_score : 0);
  const placed = new Set(teams.flat());
  const unassigned = confirmed.filter((m) => !placed.has(m.user_id));
  const { totals, spread } = teamTotals(teams, scoreOf);
  const published = !!(r && r.split && r.split.published) && !dirty;
  const maxK = maxTeamCount(nConf);
  const kk = Math.min(Math.max(k || 2, 2), maxK);

  const done = (data) => { qc.setQueryData(['roster', match.match_id], data); setDirty(false); setPicked(null); };
  const auto = useMutation({
    mutationFn: (mode) => api.splitTeams(match.match_id, kk, mode),
    onSuccess: (d) => { done(d); toast.success('הכוחות חולקו. אפשר לשנות ידנית לפני הפרסום'); },
    onError: (e) => toast.error(e.message),
  });
  const save = useMutation({
    mutationFn: (publish) => api.saveSplit(match.match_id, teams, publish),
    onSuccess: (d, publish) => { done(d); toast.success(publish ? 'הכוחות פורסמו לשחקנים' : 'נשמר'); },
    onError: (e) => toast.error(e.message),
  });

  const move = (id, toIdx) => {
    setTeams((cur) => cur.map((t, i) => (i === toIdx ? [...t.filter((x) => x !== id), id] : t.filter((x) => x !== id))));
    setDirty(true); setPicked(null);
  };
  const swap = (a, b) => {
    setTeams((cur) => cur.map((t) => t.map((x) => (x === a ? b : x === b ? a : x))));
    setDirty(true); setPicked(null);
  };
  const tapPlayer = (id) => {
    if (picked == null) { setPicked(id); return; }
    if (picked === id) { setPicked(null); return; }
    const inTeam = (x) => teams.findIndex((t) => t.includes(x));
    if (inTeam(picked) >= 0 && inTeam(id) >= 0) swap(picked, id); else setPicked(id);
  };
  const publish = async () => {
    const ok = await confirm({ title: 'לפרסם את הכוחות?', message: 'כל השחקנים יראו באיזו קבוצה הם משחקים.', confirmText: 'פרסם' });
    if (ok) save.mutate(true);
  };

  const emptyTeams = teams.some((t) => t.length === 0);
  const player = (id, teamIdx) => {
    const m = byId[id]; if (!m) return null;
    const sel = picked === id;
    return (
      <Pressable key={id} onPress={() => tapPlayer(id)} accessibilityLabel={`${m.nickname}, מחיר ${m.player_score}${sel ? ', נבחר' : ''}`} accessibilityState={{ selected: sel }}>
        <View style={[row, { alignItems: 'center', gap: 10, padding: 8, borderRadius: 14, backgroundColor: sel ? colors.surfaceAlt : 'transparent', borderWidth: sel ? 2 : 1, borderColor: sel ? colors.link : 'transparent' }]}>
          <Avatar name={m.nickname} picture={m.picture} size={34} />
          <Text style={{ flex: 1 }} variant="bodyStrong">{m.nickname}</Text>
          <Text variant="caption" tone="muted">{m.player_score}</Text>
          {sel ? <Icon name="swap-horizontal" size={18} tone="link" /> : null}
        </View>
      </Pressable>
    );
  };

  if (next.isLoading || q.isLoading) return <Screen title="חלוקת כוחות"><SkeletonList rows={3} height={110} /></Screen>;
  if (!match) return <Screen title="חלוקת כוחות"><EmptyState icon="calendar-outline" title="אין משחק קרוב" message="קבעו משחק כדי לחלק כוחות." /></Screen>;

  return (
    <Screen title="חלוקת כוחות" onRefresh={q.refetch} refreshing={q.isRefetching}>
      <Card style={{ gap: 10 }}>
        <View style={[row, { alignItems: 'center', justifyContent: 'space-between' }]}>
          <Text variant="heading">אישורי הגעה</Text>
          <Badge tone="success" icon="radio-button-on" label="מתעדכן חי" />
        </View>
        <View style={[row, { gap: 8 }]}>
          {[['yes', 'מגיעים', confirmed.length, colors.success], ['none', 'ממתינים', waiting.length, colors.text], ['no', 'לא מגיעים', declined.length, colors.danger]].map(([key, label, n, c]) => (
            <View key={key} style={{ flex: 1, alignItems: 'center', padding: 10, borderRadius: 14, backgroundColor: colors.surfaceAlt }}>
              <Text variant="numberLg" tone={c}>{n}</Text>
              <Text variant="caption" tone="muted">{label}</Text>
            </View>
          ))}
        </View>
        {waiting.length ? <Text variant="caption" tone="muted">עוד לא ענו: {waiting.map((m) => m.nickname).join(', ')}</Text> : null}
      </Card>

      {nConf < 4 ? (
        <EmptyState icon="people-outline" title="עוד אין מספיק מאשרים" message="צריך לפחות 4 שחקנים שאישרו הגעה כדי לחלק לשתי קבוצות. המסך מתעדכן לבד כשמישהו עונה." />
      ) : (
        <>
          <Stepper label="מספר קבוצות" value={kk} min={2} max={maxK} onChange={setK} />
          <Text variant="caption" tone="muted">
            ל-{nConf} שחקנים מומלץ {suggestTeamCount(nConf)} קבוצות (בערך {Math.round(nConf / suggestTeamCount(nConf))} בכל קבוצה).
            {r.split && kk !== r.split.team_count ? ' שינוי המספר יחשב חלוקה חדשה.' : ''}
          </Text>
          <View style={[row, { gap: 10 }]}>
            <View style={{ flex: 1 }}><Button title={teams.length ? 'חלק מחדש לפי איזון' : 'חלק לפי איזון'} icon="scale-outline" loading={auto.isPending && auto.variables === 'balanced'} onPress={() => auto.mutate('balanced')} /></View>
            <View style={{ flex: 1 }}><Button title="ערבוב אקראי" icon="shuffle" variant="soft" loading={auto.isPending && auto.variables === 'random'} onPress={() => auto.mutate('random')} /></View>
          </View>
        </>
      )}

      {teams.length ? (
        <View style={{ gap: 12 }}>
          <View style={[row, { alignItems: 'center', justifyContent: 'space-between' }]}>
            <Text variant="heading">הכוחות</Text>
            <Badge tone={spread <= 4 ? 'success' : 'warning'} icon="scale-outline" label={`פער בין קבוצות: ${Math.round(spread * 10) / 10}`} />
          </View>
          {picked != null ? <Text variant="caption" tone="link">בחרת את {byId[picked] && byId[picked].nickname}. לחצו על שחקן אחר להחלפה, או על "העבר לכאן" בקבוצה.</Text> : <Text variant="caption" tone="muted">אפשר לשנות ידנית: לחצו על שחקן ואז על שחקן אחר (החלפה) או על קבוצה (העברה).</Text>}
          {teams.map((ids, i) => {
            const look = teamLook(i + 1, match);
            const here = picked != null && ids.includes(picked);
            return (
              <Card key={i} style={{ gap: 6 }}>
                <View style={[row, { alignItems: 'center', gap: 10, marginBottom: 4 }]}>
                  <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: look.hex, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.border }}>
                    <Icon name="shirt" size={18} color={look.dark ? '#111827' : '#FFFFFF'} />
                  </View>
                  <Text variant="bodyStrong" style={{ flex: 1 }}>קבוצה {i + 1} · {look.name}</Text>
                  <Text variant="caption" tone="muted">{ids.length} שחקנים · {totals[i]} נק'</Text>
                </View>
                {ids.map((id) => player(id, i))}
                {picked != null && !here ? <Button title="העבר לכאן" icon="arrow-down" variant="soft" small onPress={() => move(picked, i)} /> : null}
              </Card>
            );
          })}
          {unassigned.length ? (
            <Card style={{ gap: 6, borderWidth: 1, borderColor: colors.action }}>
              <Text variant="bodyStrong">אישרו הגעה וטרם שובצו ({unassigned.length})</Text>
              {unassigned.map((m) => player(m.user_id, -1))}
              {picked != null && unassigned.some((m) => m.user_id === picked) ? (
                <View style={[row, { flexWrap: 'wrap', gap: 8 }]}>
                  {teams.map((_, i) => <Button key={i} title={`לקבוצה ${i + 1}`} small variant="soft" onPress={() => move(picked, i)} />)}
                </View>
              ) : <Text variant="caption" tone="muted">בחרו שחקן ואז קבוצה כדי לשבץ.</Text>}
            </Card>
          ) : null}

          {!dirty && serverTeams.length && published ? (
            <ScorekeeperCard match={match} teams={serverTeams} byId={byId} confirmedIds={confirmed.map((m) => m.user_id)} />
          ) : null}

          <View style={{ gap: 10 }}>
            {published ? (
              <>
                <Badge tone="success" icon="checkmark-circle" label="הכוחות פורסמו לשחקנים" />
                <Button title="בטל פרסום" variant="soft" loading={save.isPending} onPress={() => save.mutate(false)} />
              </>
            ) : (
              <>
                {dirty ? <Button title="שמור שינויים" icon="save-outline" variant="soft" loading={save.isPending && save.variables === false} disabled={emptyTeams} onPress={() => save.mutate(false)} /> : null}
                <Button title="פרסם לשחקנים" icon="megaphone-outline" disabled={unassigned.length > 0 || emptyTeams} loading={save.isPending && save.variables === true} onPress={publish} />
                {unassigned.length > 0 ? <Text variant="caption" tone="muted" center>שבצו את כל מי שאישר הגעה כדי לפרסם.</Text> : null}
              </>
            )}
          </View>
        </View>
      ) : null}
      {declined.length ? <Text variant="caption" tone="muted">לא מגיעים: {declined.map((m) => m.nickname).join(', ')}</Text> : null}
    </Screen>
  );
}

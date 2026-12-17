import React, { useState } from 'react';
import { View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Avatar, Badge, Button, Card, Icon, ListRow, Sheet, Text, useToast } from '../ui';
import { api } from '../api/endpoints';
import { useGameState } from '../hooks/data';
import { teamLook } from '../lib/teams';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/**
 * Manager: one scorekeeper per team (or one for the evening when only two teams play). With several teams the scorekeeper of
 * the team that waits outside starts each game and enters the goals, so nobody on the pitch has to.
 */
export default function ScorekeeperCard({ match, teams, byId, confirmedIds }) {
  const { colors } = useTheme();
  const toast = useToast();
  const qc = useQueryClient();
  const q = useGameState(match.match_id);
  const st = q.data;
  const [pick, setPick] = useState(null);   // team_no being edited
  const [busy, setBusy] = useState(false);
  if (!st || !teams.length) return null;
  const k = teams.length;
  const slots = k === 2 ? [0] : teams.map((_, i) => i + 1);
  const skOf = (n) => (st.scorekeepers || []).find((s) => s.team_no === n);
  const missing = slots.filter((n) => !skOf(n)).length;
  const inProgress = st.phase === 'live';

  const run = async (fn, okMsg) => {
    setBusy(true);
    try { await fn(); await qc.invalidateQueries({ queryKey: ['game'] }); if (okMsg) toast.success(okMsg); } catch (e) { toast.error(e.message); } finally { setBusy(false); setPick(null); }
  };
  const candidates = pick == null ? [] : (pick === 0 ? confirmedIds : teams[pick - 1] || []).map((id) => byId[id]).filter(Boolean);

  return (
    <Card style={{ gap: 12 }}>
      <View style={[row, { alignItems: 'center', gap: 10 }]}>
        <Icon name="clipboard-outline" size={24} tone="primary" />
        <View style={{ flex: 1 }}>
          <Text variant="heading">מי מתעד את המשחקים?</Text>
          <Text variant="caption" tone="muted">{k === 2 ? 'בערב עם שתי קבוצות בוחרים מתעד אחד לכל הערב, עדיף מי שלא משחק.' : 'מתעד הקבוצה הממתינה מתחיל כל משחק ומזין שערים ובישולים.'}</Text>
        </View>
      </View>
      {slots.map((n) => {
        const s = skOf(n);
        const look = n === 0 ? null : teamLook(n, match);
        const p = s ? byId[s.user_id] : null;
        return (
          <ListRow key={n} title={n === 0 ? 'מתעד הערב' : `קבוצה ${look.name}`} subtitle={s ? s.nickname : 'עוד לא נבחר'}
            leading={p ? <Avatar name={p.nickname} picture={p.picture} size={40} /> : <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: look ? look.hex : colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}><Icon name="person-add-outline" size={20} color={look && !look.dark ? '#FFFFFF' : colors.text} /></View>}
            chevron onPress={inProgress ? undefined : () => setPick(n)} />
        );
      })}
      {missing ? <Button title="בחר אוטומטית" icon="sparkles-outline" variant="soft" small loading={busy} disabled={inProgress} onPress={() => run(() => api.autoScorekeepers(match.match_id), 'המתעדים נבחרו')} /> : <Badge tone="success" icon="checkmark-circle" label="לכל קבוצה יש מתעד" />}

      <Sheet visible={pick != null} onClose={() => setPick(null)} title={pick === 0 ? 'מי מתעד את הערב?' : 'בחר מתעד לקבוצה'}>
        {candidates.map((p) => (
          <ListRow key={p.user_id} title={p.nickname} leading={<Avatar name={p.nickname} picture={p.picture} size={40} />}
            trailing={skOf(pick) && skOf(pick).user_id === p.user_id ? <Icon name="checkmark-circle" size={22} tone="success" /> : null}
            onPress={() => run(() => api.setScorekeeper(match.match_id, pick, p.user_id), 'המתעד נבחר')} />
        ))}
        {skOf(pick) ? <Button title="הסר מתעד" variant="ghost" onPress={() => run(() => api.setScorekeeper(match.match_id, pick, null))} /> : null}
      </Sheet>
    </Card>
  );
}

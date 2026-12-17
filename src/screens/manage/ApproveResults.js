import React, { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Button, EmptyState, ListRow, Screen, Sheet, SkeletonList, Stat, Text, useToast, Badge } from '../../ui';
import { useSession } from '../../state/session';
import { useInvalidateGame, usePending } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

export default function ApproveResults() {
  const { league, members } = useSession();
  const { colors } = useTheme();
  const toast = useToast();
  const invalidate = useInvalidateGame();
  const q = usePending(league.id, true);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const who = (id) => members.find((m) => m.user_id === id) || { nickname: 'שחקן', user_id: id };

  const decide = async (approve) => {
    setBusy(true);
    try {
      await api.decideResult(open.user_id, open.match_id, approve);
      await invalidate();
      setOpen(null);
      toast.success(approve ? 'התוצאות אושרו והניקוד עודכן' : 'התוצאות נדחו. השחקן יזין אותן מחדש');
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  const list = q.data || [];
  const player = open ? who(open.user_id) : null;

  return (
    <Screen title="תוצאות ממתינות לאישור" onRefresh={q.refetch} refreshing={q.isRefetching}>
      {q.isLoading ? <SkeletonList rows={4} /> : q.isError ? (
        <EmptyState icon="cloud-offline-outline" title="לא הצלחנו לטעון" message={q.error.message} actionLabel="נסה שוב" onAction={q.refetch} />
      ) : list.length === 0 ? (
        <EmptyState icon="checkmark-done-outline" title="אין תוצאות" message="כל התוצאות אושרו. שוק ההעברות פתוח." />
      ) : (
        <View style={{ gap: 10 }}>
          <Text tone="muted">בחר שחקן לצפיה בתוצאות</Text>
          {list.map((r) => {
            const p = who(r.user_id);
            return (
              <ListRow key={`${r.match_id}-${r.user_id}`} title={p.nickname} subtitle={`${r.goals_scored} שערים · ${r.assists} בישולים`} chevron
                leading={<Avatar name={p.nickname} picture={p.picture} size={44} />} onPress={() => setOpen(r)} />
            );
          })}
        </View>
      )}

      <Sheet visible={!!open} onClose={() => setOpen(null)} title={player ? `אישור תוצאות של ${player.nickname}` : ''}>
        {open ? (
          <>
            <View style={[row, { flexWrap: 'wrap', gap: 12 }]}>
              {[['שערים שכבש', open.goals_scored], ['בישולים', open.assists], ['נצחונות', open.wins], ['החמצות פנדל', open.pen_missed], ['שערים שספג כשוער', open.goals_recieved]].map(([l, v]) => (
                <View key={l} style={{ width: '31%', flexGrow: 1, backgroundColor: colors.surfaceAlt, borderRadius: 14, paddingVertical: 14 }}>
                  <Stat value={v} label={l} />
                </View>
              ))}
            </View>
            <View style={[row, { gap: 12 }]}>
              <Button title="אשר תוצאות" icon="checkmark" variant="success" loading={busy} onPress={() => decide(true)} style={{ flex: 1 }} />
              <Button title="דחה" icon="close" variant="danger" disabled={busy} onPress={() => decide(false)} style={{ flex: 1 }} />
            </View>
          </>
        ) : null}
      </Sheet>
    </Screen>
  );
}

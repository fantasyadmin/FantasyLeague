import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Avatar, Badge, EmptyState, Screen, Sheet, SkeletonList, Text, Pressable, Icon } from '../../ui';
import { useSession } from '../../state/session';
import { useTeams } from '../../hooks/data';
import PlayerRow from '../../components/PlayerRow';
import LeaguePodium from '../../components/LeaguePodium';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

export default function LeagueTable() {
  const { league, members, user } = useSession();
  const { colors } = useTheme();
  const teams = useTeams(league.id);
  const [open, setOpen] = useState(null);

  const rows = useMemo(() => {
    const owners = Object.fromEntries(members.map((m) => [m.user_id, m]));
    return [...(teams.data || [])]
      .sort((a, b) => b.team_points - a.team_points)
      .map((t, i) => ({ ...t, place: i + 1, owner: owners[t.user_id] }));
  }, [teams.data, members]);

  const players = open ? [open.pl1, open.pl2, open.pl3, open.pl4].map((a) => a && a[0]).filter(Boolean) : [];

  return (
    <Screen title="טבלת הליגה" subtitle={league.name} scroll onRefresh={teams.refetch} refreshing={teams.isRefetching} back={false}>
      {teams.isLoading ? <SkeletonList rows={6} height={64} /> : teams.isError ? (
        <EmptyState icon="cloud-offline-outline" title="לא הצלחנו לטעון את הטבלה" message={teams.error.message} actionLabel="נסה שוב" onAction={teams.refetch} />
      ) : rows.length === 0 ? (
        <EmptyState icon="trophy-outline" title="אין קבוצות בליגה" message="הזמינו חברים כדי שהטבלה תתחיל לזוז." />
      ) : (
        <View style={{ gap: 10 }}>
          {rows.length >= 3 && rows[0].team_points > 0 ? <LeaguePodium rows={rows.slice(0, 3)} onPress={setOpen} myId={user.id} /> : null}
          {/* column header: מקום / בעלים / נבחרת / ניקוד */}
          <View style={[row, { paddingHorizontal: 14, gap: 12 }]}>
            <Text variant="caption" tone="muted" style={{ width: 36 }}>מקום</Text>
            <Text variant="caption" tone="muted" style={{ flex: 1 }}>בעלים</Text>
            <Text variant="caption" tone="muted" style={{ width: 70, textAlign: 'center' }}>נבחרת</Text>
            <Text variant="caption" tone="muted" style={{ width: 56, textAlign: 'center' }}>ניקוד</Text>
          </View>
          {rows.map((t) => {
            const mine = t.user_id === user.id;
            const squad = [t.pl1, t.pl2, t.pl3, t.pl4].map((a) => a && a[0]).filter(Boolean);
            // the medal stands in for the rank number, so it must stay visible (3:1) on a white row too
            const medal = t.place <= 3 ? (colors.mode === 'dark' ? ['#F2B632', '#9AA5B1', '#C98B4A'] : ['#B7860B', '#7A8794', '#A86A2E'])[t.place - 1] : null;
            return (
              <Pressable key={t.team_id} onPress={() => setOpen(t)} accessibilityLabel={`מקום ${t.place}, ${t.owner ? t.owner.nickname : ''}, ${t.team_points} נקודות`}>
                <View style={[row, { alignItems: 'center', gap: 12, minHeight: 68, paddingHorizontal: 14, borderRadius: 16, borderWidth: mine ? 2 : 1, borderColor: mine ? colors.link : colors.border, backgroundColor: mine ? colors.surfaceAlt : colors.surface }]}>
                  <View style={{ width: 36, alignItems: 'center' }}>
                    {medal ? <Icon name="medal" size={26} color={medal} /> : <Text variant="number" tone="muted" style={{ fontSize: 18 }}>{t.place}</Text>}
                  </View>
                  <View style={[row, { flex: 1, alignItems: 'center', gap: 10 }]}>
                    <Avatar name={t.owner ? t.owner.nickname : '?'} picture={t.owner && t.owner.picture} size={36} />
                    <Text variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>{t.owner ? t.owner.nickname : 'שחקן'}</Text>
                  </View>
                  <View style={{ width: 70, alignItems: 'center' }}>
                    <Text variant="label" tone="muted">{squad.length}/4</Text>
                  </View>
                  <Text variant="number" tone="primary" style={{ width: 56, textAlign: 'center' }}>{t.team_points}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      )}

      <Sheet visible={!!open} onClose={() => setOpen(null)} title={open ? `קבוצת הפנטזי של ${(open.owner && open.owner.nickname) || ''}` : ''}>
        {players.length === 0 ? (
          <EmptyState icon="people-outline" title="לא נבחרו שחקנים לקבוצה" />
        ) : (
          <>
            <Text variant="label" tone="muted">שחקני הקבוצה</Text>
            {players.map((p) => <PlayerRow key={p.user_id} player={p} showPrice />)}
          </>
        )}
      </Sheet>
    </Screen>
  );
}

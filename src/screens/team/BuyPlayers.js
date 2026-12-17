import React, { useState } from 'react';
import { View } from 'react-native';
import { Badge, EmptyState, Screen, SkeletonList, Text, Card, Stat, useToast, useConfirm, Icon } from '../../ui';
import { useSession } from '../../state/session';
import { useMyTeam, useInvalidateGame } from '../../hooks/data';
import { api } from '../../api/endpoints';
import PlayerRow from '../../components/PlayerRow';
import PlayerSheet from '../../components/PlayerSheet';
import { row } from '../../theme/rtl';
import { gamesLabel, goalsLabel } from '../../lib/format';

export default function BuyPlayers({ navigation }) {
  const { team, members } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const invalidate = useInvalidateGame();
  const q = useMyTeam(team.id);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState(null);

  const t = q.data;
  const owned = t ? [t.player1, t.player2, t.player3, t.player4].filter(Boolean).map((p) => p.user_id) : [];
  const budget = t ? t.team_budget : team.budget;
  const full = owned.length >= 4;
  const list = members.filter((m) => !owned.includes(m.user_id)).sort((a, b) => b.player_score - a.player_score);

  const buy = async (p) => {
    if (busy) return;
    const ok = await confirm({ title: `לקנות את ${p.nickname}?`, message: `המחיר ${p.player_score} מתוך התקציב שלך (${budget}). יישאר לך ${budget - p.player_score}.`, confirmText: 'קנה שחקן' });
    if (!ok) return;
    setBusy(true);
    try {
      await api.buy(team.id, p.user_id);
      await invalidate();
      toast.success(`${p.nickname} הצטרף לקבוצה שלך`);
      navigation.goBack();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <Screen title="קניית שחקן לקבוצת הפנטזי" onRefresh={q.refetch} refreshing={q.isRefetching}>
      <Card>
        <View style={[row, { justifyContent: 'space-around' }]}>
          <Stat value={budget} label="תקציב" tone="success" />
          <Stat value={`${owned.length}/4`} label="שחקנים בקבוצה" />
        </View>
      </Card>
      {full ? <Badge tone="warning" icon="information-circle" label="הקבוצה מלאה — מכור שחקן כדי לקנות חדש" /> : null}
      {q.isLoading ? <SkeletonList rows={5} /> : list.length === 0 ? (
        <EmptyState icon="people-outline" title="אין שחקנים זמינים לקנייה" message="כל שחקני הליגה כבר בקבוצה שלך." />
      ) : (
        <View style={{ gap: 10 }}>
          {list.map((p) => {
            const cannot = full || p.player_score > budget;
            return (
              <View key={p.user_id} style={{ opacity: cannot ? 0.55 : 1 }}>
                <PlayerRow
                  player={p}
                  onPress={() => (cannot ? setDetail(p) : buy(p))}
                  trailing={<Icon name={cannot ? 'information-circle-outline' : 'cart-outline'} size={22} tone={cannot ? 'muted' : 'success'} />}
                  subtitle={p.player_score > budget ? 'מעל התקציב שלך' : p.games_played ? `${gamesLabel(p.games_played)} · ${goalsLabel(p.total_goals_scored)}` : 'עדיין לא שיחק'}
                />
              </View>
            );
          })}
        </View>
      )}
      <PlayerSheet player={detail} onClose={() => setDetail(null)} />
    </Screen>
  );
}

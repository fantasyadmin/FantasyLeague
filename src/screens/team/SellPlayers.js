import React, { useState } from 'react';
import { View } from 'react-native';
import { EmptyState, Screen, SkeletonList, useToast, useConfirm, Icon } from '../../ui';
import { useSession } from '../../state/session';
import { useMyTeam, useInvalidateGame } from '../../hooks/data';
import { api } from '../../api/endpoints';
import PlayerRow from '../../components/PlayerRow';

export default function SellPlayers({ navigation }) {
  const { team } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const invalidate = useInvalidateGame();
  const q = useMyTeam(team.id);
  const [busy, setBusy] = useState(false);
  const t = q.data;
  const players = t ? [t.player1, t.player2, t.player3, t.player4].filter(Boolean) : [];

  const sell = async (p) => {
    if (busy) return;
    const ok = await confirm({ title: `למכור את ${p.nickname}?`, message: `תקבל ${p.player_score} לתקציב הקבוצה.`, confirmText: 'מכור שחקן', danger: true });
    if (!ok) return;
    setBusy(true);
    try {
      await api.sell(team.id, p.user_id);
      await invalidate();
      toast.success(`${p.nickname} נמכר`);
      navigation.goBack();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <Screen title="מכור שחקן" onRefresh={q.refetch} refreshing={q.isRefetching}>
      {q.isLoading ? <SkeletonList rows={4} /> : players.length === 0 ? (
        <EmptyState icon="people-outline" title="לא נבחרו שחקנים לקבוצה" message="קנה שחקן ממסך ניהול הקבוצה." />
      ) : (
        <View style={{ gap: 10 }}>
          {players.map((p) => <PlayerRow key={p.user_id} player={p} onPress={() => sell(p)} trailing={<Icon name="remove-circle-outline" size={24} tone="danger" />} />)}
        </View>
      )}
    </Screen>
  );
}

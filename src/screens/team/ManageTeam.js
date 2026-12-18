import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, EmptyState, Screen, SkeletonList, Stat, Text, Icon } from '../../ui';
import { useSession } from '../../state/session';
import { useMyTeam } from '../../hooks/data';
import SquadPitch from '../../components/SquadPitch';
import { myPlace } from '../../lib/standings';
import { ECONOMY } from '../../config';
import PlayerSheet from '../../components/PlayerSheet';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

export default function ManageTeam({ navigation }) {
  const { team, user, members } = useSession();
  const { colors } = useTheme();
  const q = useMyTeam(team.id);
  const [detail, setDetail] = useState(null);
  const t = q.data;
  const players = t ? [t.player1, t.player2, t.player3, t.player4] : [];
  const count = players.filter(Boolean).length;
  const spent = players.filter(Boolean).reduce((s, p) => s + (p.player_score || 0), 0);
  const budget = t ? t.team_budget : team.budget;
  const place = myPlace(members, user.id);

  return (
    <Screen title="קבוצת פנטזי" scroll back={false} onRefresh={q.refetch} refreshing={q.isRefetching}>
      <Card>
        <View style={[row, { justifyContent: 'space-around' }]}>
          <Stat value={t ? t.team_points : team.points} label='סה"כ נקודות' tone="primary" />
          <View style={{ width: 1, backgroundColor: colors.border }} />
          <Stat value={place.place ? `${place.place}/${place.of}` : '-'} label="מקום בליגה" />
          <View style={{ width: 1, backgroundColor: colors.border }} />
          <Stat value={budget} label="תקציב" tone="success" />
        </View>
        <View style={{ marginTop: 14, gap: 6 }}>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surfaceAlt, overflow: 'hidden' }}>
            <View style={{ width: `${Math.max(0, Math.min(100, (spent / ECONOMY.startingBudget) * 100))}%`, height: '100%', borderRadius: 4, backgroundColor: colors.success }} />
          </View>
          <Text variant="caption" tone="muted">{count === 4 ? 'ההרכב מלא. אפשר להחליף שחקן דרך "מכור שחקן".' : `${4 - count} מקומות פנויים · שווי ההרכב ${spent}`}</Text>
        </View>
      </Card>

      <View style={{ gap: 10 }}>
        <View style={[row, { justifyContent: 'space-between', alignItems: 'center' }]}>
          <Text variant="heading" accessibilityRole="header">ההרכב שלך</Text>
          <Text variant="label" tone="muted">{count}/4</Text>
        </View>
        {q.isLoading ? <SkeletonList rows={4} /> : q.isError ? (
          <EmptyState icon="cloud-offline-outline" title="לא הצלחנו לטעון את הקבוצה" message={q.error.message} actionLabel="נסה שוב" onAction={q.refetch} />
        ) : (
          <SquadPitch players={players} onPlayer={setDetail} onEmpty={() => navigation.navigate('BuyPlayers')} />
        )}
      </View>

      <View style={{ gap: 12 }}>
        <Button title="קנה שחקן" icon="add" variant="success" onPress={() => navigation.navigate('BuyPlayers')} />
        {/* selling is a normal move, not a destructive one: one strong button (buy) per screen; the sale is confirmed in a red dialog */}
        <Button title="מכור שחקן" icon="remove" variant="soft" disabled={count === 0} onPress={() => navigation.navigate('SellPlayers')} />
        <Button title="השוואת שחקנים" icon="git-compare-outline" variant="soft" onPress={() => navigation.navigate('Compare')} />
      </View>
      <PlayerSheet player={detail} onClose={() => setDetail(null)} />
    </Screen>
  );
}

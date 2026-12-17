import React from 'react';
import { View } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Icon, Text, useToast } from '../ui';
import { api } from '../api/endpoints';
import { useSession } from '../state/session';
import { useRoster } from '../hooks/data';
import { teamLook } from '../lib/teams';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** "Are you coming?" for the next match: two big answers, live counts, and the player's team once published. */
export default function AttendanceCard({ match, navigation }) {
  const { user, league } = useSession();
  const { colors } = useTheme();
  const toast = useToast();
  const qc = useQueryClient();
  const q = useRoster(match && match.match_id);
  const r = q.data;

  const answer = useMutation({
    mutationFn: (status) => api.setAttendance(match.match_id, status),
    onMutate: async (status) => {
      await qc.cancelQueries({ queryKey: ['roster', match.match_id] });
      const prev = qc.getQueryData(['roster', match.match_id]);
      if (prev) qc.setQueryData(['roster', match.match_id], { ...prev, my_status: status });
      return { prev };
    },
    onSuccess: (data) => qc.setQueryData(['roster', match.match_id], data),
    onError: (e, _s, ctx) => { if (ctx && ctx.prev) qc.setQueryData(['roster', match.match_id], ctx.prev); toast.error(e.message); },
  });

  if (!match) return null;
  const mine = r ? r.my_status : 'none';
  const counts = r ? r.counts : { yes: 0, no: 0, none: 0 };
  const me = r && r.members.find((m) => m.user_id === user.id);
  const myTeam = me && me.team_no;
  const pick = (status) => answer.mutate(mine === status ? 'none' : status);

  const choice = (status, label, icon, ok) => {
    const on = mine === status;
    return (
      <View style={{ flex: 1 }}>
        <Button title={label} icon={on ? 'checkmark-circle' : icon} variant={on ? (ok ? 'success' : 'danger') : 'soft'} onPress={() => pick(status)} accessibilityLabel={`${label}${on ? ', נבחר' : ''}`} />
      </View>
    );
  };

  return (
    <Card style={{ gap: 12 }}>
      <View style={[row, { alignItems: 'center', justifyContent: 'space-between' }]}>
        <Text variant="heading">מגיעים למשחק?</Text>
        <View style={[row, { alignItems: 'center', gap: 6 }]}>
          <Icon name="people" size={18} tone="primary" />
          <Text variant="number" accessibilityLabel={`${counts.yes} אישרו הגעה`}>{counts.yes}</Text>
          <Text variant="caption" tone="muted">אישרו</Text>
        </View>
      </View>
      <View style={[row, { gap: 10 }]}>
        {choice('yes', 'אני מגיע', 'checkmark', true)}
        {choice('no', 'לא מגיע', 'close', false)}
      </View>
      <Text variant="caption" tone="muted">
        {mine === 'none' ? 'עוד לא ענית. ' : ''}{counts.no} לא מגיעים · {counts.none} עוד לא ענו
      </Text>
      {myTeam && r.split && r.split.published ? (
        <View style={[row, { alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, backgroundColor: colors.surfaceAlt }]}>
          <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: teamLook(myTeam, match).hex, borderWidth: 2, borderColor: colors.border }} />
          <Text variant="bodyStrong" style={{ flex: 1 }}>אתה בקבוצה {myTeam} ({teamLook(myTeam, match).name})</Text>
        </View>
      ) : null}
      {league.isManager ? (
        <Button title={`חלוקת כוחות (${counts.yes})`} icon="shuffle" variant="ghost" onPress={() => navigation.navigate('TeamSplit')} />
      ) : null}
    </Card>
  );
}

import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, EmptyState, Screen, SkeletonList, Stepper, Text, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useInvalidateGame, useLastMatch } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { matchDate, shortDate } from '../../lib/format';
import { useTheme } from '../../theme/ThemeProvider';

export default function PlaceResults({ navigation }) {
  const { colors } = useTheme();
  const { league, user } = useSession();
  const toast = useToast();
  const invalidate = useInvalidateGame();
  const q = useLastMatch(league.id);
  const [v, setV] = useState({ wins: 0, goals: 0, assists: 0, pen: 0, conceded: 0 });
  const [loading, setLoading] = useState(false);
  const set = (k) => (n) => setV((o) => ({ ...o, [k]: n }));

  const submit = async () => {
    setLoading(true);
    try {
      await api.submitResults({
        user_id: user.id, match_id: q.data.match_id, wins: v.wins, goals_scored: v.goals, assists: v.assists,
        pen_missed: v.pen, goals_recieved: v.conceded, match_color: 'blue',
      });
      await invalidate();
      toast.success('התוצאות נשלחו. מנהל הליגה יאשר אותן בקרוב');
      navigation.goBack();
    } catch (e) { toast.error(e.message); } finally { setLoading(false); }
  };

  return (
    <Screen title="הזן תוצאות" keyboard>
      {q.isLoading ? <SkeletonList rows={5} height={64} /> : !q.data ? (
        <EmptyState icon="football-outline" title="עדיין לא התקיים משחק" message="הזנת תוצאות זמינה לאחר משחקי צ'כונה בלבד" />
      ) : (
        <>
          <View style={{ backgroundColor: colors.surfaceAlt, borderRadius: 16, padding: 14, gap: 2 }}>
            <Text variant="caption" tone="muted">המשחק של {shortDate(matchDate(q.data))}</Text>
            <Text variant="subheading">כמה הלך לך? המנהל יאשר והנקודות ייכנסו לטבלה.</Text>
          </View>
          <Stepper label="נצחונות" value={v.wins} onChange={set('wins')} />
          <Stepper label="שערים שהבקעתי" value={v.goals} onChange={set('goals')} />
          <Stepper label="בישולים שלי" value={v.assists} onChange={set('assists')} />
          <Stepper label="החמצות פנדלים" value={v.pen} onChange={set('pen')} />
          <Stepper label="שערים שקיבלתי כשוער" value={v.conceded} onChange={set('conceded')} />
          <Button title="שליחת תוצאות" onPress={submit} loading={loading} />
        </>
      )}
    </Screen>
  );
}

import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, EmptyState, Icon, Screen, Sheet, SkeletonList, Text, ListRow, useToast, useConfirm } from '../../ui';
import { shirtHex, shirtLabel } from '../../ui/Swatches';
import { useSession } from '../../state/session';
import { useInvalidateGame, useNextMatch, useRoster } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { longDate, matchDate, timeText } from '../../lib/format';
import { mapApps, openUrl } from '../../lib/navigate';
import LocationMap from '../../components/LocationMap';
import AttendanceCard from '../../components/AttendanceCard';
import TeamsView from '../../components/TeamsView';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

export default function ExistingMatch({ navigation }) {
  const { league, user } = useSession();
  const { colors } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const invalidate = useInvalidateGame();
  const q = useNextMatch(league.id);
  const roster = useRoster(q.data && q.data.match_id);
  const [nav, setNav] = useState(false);
  const m = q.data;
  const at = matchDate(m);
  const hasLoc = m && m.lat != null && m.lng != null;

  const cancel = async () => {
    const ok = await confirm({ title: 'לבטל את המשחק?', message: 'המשחק יימחק מלוח המשחקים של הליגה.', confirmText: 'בטל משחק', danger: true });
    if (!ok) return;
    try { await api.cancelMatch(m.match_id); await invalidate(); toast.success('המשחק בוטל'); navigation.goBack(); } catch (e) { toast.error(e.message); }
  };

  return (
    <Screen title="משחק צ'כונה" onRefresh={q.refetch} refreshing={q.isRefetching}>
      {q.isLoading ? <SkeletonList rows={3} height={110} /> : !m ? (
        <EmptyState icon="calendar-outline" title="עדיין לא קבעתם משחק?" message={'נווטו למסך "משחק חדש" והזמינו את החבר\'ה!'} actionLabel={league.isManager ? 'קבע משחק' : undefined} onAction={() => navigation.navigate('Tabs', { screen: 'NewGame' })} />
      ) : (
        <>
          <Card style={[row, { justifyContent: 'space-around' }]}>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Icon name="calendar-outline" size={26} tone="primary" />
              <Text variant="caption" tone="muted">תאריך</Text>
              <Text variant="bodyStrong">{longDate(at)}</Text>
            </View>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Icon name="time-outline" size={26} tone="primary" />
              <Text variant="caption" tone="muted">שעה</Text>
              <Text variant="number">{timeText(at)}</Text>
            </View>
          </Card>

          <AttendanceCard match={m} navigation={navigation} />
          <TeamsView roster={roster.data} match={m} meId={user.id} />

          <Card style={{ gap: 12 }}>
            <Text variant="heading">מה ללבוש?</Text>
            <View style={[row, { alignItems: 'center', justifyContent: 'center', gap: 20 }]}>
              {[m.color1, m.color2].map((c, i) => (
                <React.Fragment key={i}>
                  {i === 1 ? <Text variant="title" tone="link">או</Text> : null}
                  <View style={{ alignItems: 'center', gap: 6 }}>
                    <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: shirtHex(c), borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name="shirt" size={30} color={c === 'yellow' || c === 'whitesmoke' ? '#111827' : '#FFFFFF'} />
                    </View>
                    <Text variant="label">{shirtLabel(c)}</Text>
                  </View>
                </React.Fragment>
              ))}
            </View>
          </Card>

          {hasLoc ? (
            <Card style={{ gap: 12 }}>
              <Text variant="heading">לאן לבוא?</Text>
              <LocationMap lat={m.lat} lng={m.lng} />
              <Button title="הפעל ניווט" icon="navigate" onPress={() => setNav(true)} />
            </Card>
          ) : null}

          <Card style={{ gap: 12 }}>
            <Text variant="heading">עזרים</Text>
            <Button title="טיימר למשחק" icon="stopwatch-outline" variant="soft" onPress={() => navigation.navigate('StopWatch')} />
          </Card>
          {league.isManager ? <Button title="בטל משחק" variant="dangerGhost" onPress={cancel} /> : null}
        </>
      )}

      <Sheet visible={nav} onClose={() => setNav(false)} title="הפעל ניווט">
        {hasLoc ? mapApps(m.lat, m.lng).map((a) => (
          <ListRow key={a.key} title={a.label} leading={<Icon name={a.icon} size={24} tone="primary" />} chevron onPress={() => { setNav(false); openUrl(a.url); }} />
        )) : null}
      </Sheet>
    </Screen>
  );
}

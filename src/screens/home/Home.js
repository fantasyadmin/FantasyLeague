import React, { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar, Badge, Button, Card, Field, Pitch, Pressable, Screen, Sheet, Text, Icon, ListRow, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { api } from '../../api/endpoints';
import { useNextMatch, usePending } from '../../hooks/data';
import { matchDate } from '../../lib/format';
import { scheduleMatchReminder } from '../../lib/reminders';
import MatchTicket from '../../components/MatchTicket';
import MenuButton from '../../components/MenuButton';
import AttendanceCard from '../../components/AttendanceCard';
import TonightCard from '../../components/TonightCard';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';
import { myPlace } from '../../lib/standings';

function HudStat({ value, label, icon, onPress }) {
  return (
    <Pressable onPress={onPress} style={{ flex: 1 }} accessibilityLabel={`${label}: ${value}`}>
      <View style={{ alignItems: 'center', gap: 2, paddingVertical: 10, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.09)' }}>
        <View style={[row, { alignItems: 'center', gap: 6 }]}>
          <Icon name={icon} size={15} color="#F2B632" />
          <Text variant="number" tone="onHeader" style={{ fontSize: 20, lineHeight: 26 }}>{value}</Text>
        </View>
        <Text variant="caption" tone="onHeaderMuted">{label}</Text>
      </View>
    </Pressable>
  );
}

export default function Home({ navigation }) {
  const { user, league, team, members, me, refresh, refreshing, switchLeague } = useSession();
  const place = myPlace(members, user.id);
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const next = useNextMatch(league.id);
  const pending = usePending(league.id, league.isManager);
  const [rules, setRules] = useState(false);
  const [leagues, setLeagues] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinId, setJoinId] = useState('');
  const [joinErr, setJoinErr] = useState('');
  const [joining, setJoining] = useState(false);

  const join = async () => {
    const id = parseInt(joinId, 10);
    if (!id || id <= 0) { setJoinErr('הזן מספר ליגה תקין'); return; }
    setJoining(true); setJoinErr('');
    try {
      await api.joinLeague(id);
      setJoinOpen(false); setJoinId('');
      await switchLeague(id);
      toast.success('הצטרפת לליגה!');
    } catch (e) { setJoinErr(e.message); } finally { setJoining(false); }
  };

  useEffect(() => { if (next.data) scheduleMatchReminder(matchDate(next.data)); }, [next.data]);

  const pendingCount = (pending.data || []).length;
  const onRefresh = () => { refresh(); next.refetch(); pending.refetch(); };

  const openChat = () => {
    if (!league.invite) { toast.show(league.isManager ? 'עוד לא הוגדר צ\'אט לליגה. אפשר להוסיף אותו בהגדרות הליגה.' : 'מנהל הליגה עוד לא הוסיף צ\'אט לליגה.'); return; }
    Linking.openURL(league.invite).catch(() => toast.error('לא ניתן לפתוח את הקישור'));
  };

  return (
    <Screen scroll onRefresh={onRefresh} refreshing={refreshing} padBottom={8}>
      {/* profile card */}
      <View style={{ backgroundColor: colors.header, borderRadius: 24, padding: 16, overflow: 'hidden', gap: 10 }}>
        <Pitch width={420} height={140} style={{ position: 'absolute', top: -10, right: -20 }} />
        <Pressable onPress={() => navigation.navigate('Profile')} accessibilityLabel="פרופיל שחקן">
          <View style={[row, { alignItems: 'center', gap: 14 }]}>
            <Avatar name={user.nickname} picture={user.picture} size={64} ring="rgba(255,255,255,0.7)" />
            <View style={{ flex: 1, gap: 2 }}>
              <Text variant="caption" tone="onHeaderMuted">שחקן</Text>
              <Text variant="title" tone="onHeader" numberOfLines={1}>{user.nickname}</Text>
            </View>
            <View style={{ alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 8 }}>
              <Text variant="numberLg" tone="onHeader" style={{ fontSize: 30, lineHeight: 36 }}>{user.price}</Text>
              <Text variant="caption" tone="onHeaderMuted">ציון שחקן</Text>
            </View>
          </View>
        </Pressable>
        <View style={[row, { gap: 8 }]}>
          <HudStat icon="podium-outline" value={place.place ? `${place.place}/${place.of}` : '-'} label="מקום בליגה" onPress={() => navigation.navigate('Tabs', { screen: 'Table' })} />
          <HudStat icon="star-outline" value={team.points ?? 0} label="נקודות פנטזי" onPress={() => navigation.navigate('Tabs', { screen: 'Team' })} />
          <HudStat icon="wallet-outline" value={team.budget ?? 0} label="תקציב" onPress={() => navigation.navigate('Tabs', { screen: 'Team' })} />
        </View>
        <Pressable onPress={() => setLeagues(true)} haptic accessibilityLabel={`ליגה ${league.name}, החלפת ליגה`}>
          <View style={[row, { alignItems: 'center', gap: 6, minHeight: 44 }]}>
            <Icon name="trophy-outline" size={16} color="#B9CDE0" />
            <Text variant="label" tone="onHeaderMuted" numberOfLines={1} style={{ flexShrink: 1 }}>{league.name}</Text>
            <Icon name="chevron-down" size={16} color="#B9CDE0" />
          </View>
        </Pressable>
      </View>

      <TonightCard navigation={navigation} />
      {!user.picture || !(me.positions && me.positions.length) ? (
        <Pressable onPress={() => navigation.navigate('Profile')} accessibilityLabel="השלם את הפרופיל">
          <View style={[row, { alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.warningBg, borderWidth: 1, borderColor: colors.border }]}>
            <Icon name="person-circle-outline" size={30} tone="primary" />
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">השלם את הפרופיל</Text>
              <Text variant="caption" tone="muted">{!user.picture && !(me.positions && me.positions.length) ? 'הוסף תמונה ובחר באילו תפקידים אתה אוהב לשחק' : !user.picture ? 'הוסף תמונה כדי שיזהו אותך' : 'בחר באילו תפקידים אתה אוהב לשחק, כדי שיבחרו אותך נכון'}</Text>
            </View>
            <Icon name="chevron-back" size={20} tone="muted" />
          </View>
        </Pressable>
      ) : null}
      <MatchTicket
        match={next.data}
        isManager={league.isManager}
        onPress={() => navigation.navigate('ExistingMatch')}
        onCreate={() => navigation.navigate('NewGame')}
      />
      {next.data ? <AttendanceCard match={next.data} navigation={navigation} /> : null}

      <View style={[row, { flexWrap: 'wrap', gap: 12 }]}>
        <MenuButton title="משחק הצ'כונה הבא" icon="calendar-outline" onPress={() => navigation.navigate('ExistingMatch')} />
        <MenuButton title="צ'אט הליגה" icon="chatbubbles-outline" onPress={openChat} />
        <MenuButton title="הזן תוצאות משחק" icon="create-outline" onPress={() => navigation.navigate('PlaceResults')} />
        <MenuButton title="חוקי הליגה" icon="document-text-outline" onPress={() => setRules(true)} />
      </View>

      <View style={{ gap: 12 }}>
        <Text variant="heading" accessibilityRole="header">ניהול ליגה</Text>
        <View style={[row, { flexWrap: 'wrap', gap: 12 }]}>
          <MenuButton title="הזמן שחקן חדש" icon="person-add-outline" onPress={() => navigation.navigate('Contacts')} />
          {league.isManager ? (
            <>
              <MenuButton title="אשר תוצאות משחקים" icon="checkmark-done-outline" badge={pendingCount || undefined} onPress={() => navigation.navigate('ApproveResults')} />
              <MenuButton title="הגדרות הליגה" icon="settings-outline" onPress={() => navigation.navigate('EditLeague')} />
            </>
          ) : null}
        </View>
      </View>

      <Sheet visible={rules} onClose={() => setRules(false)} title="חוקי הליגה">
        <Text tone={league.rules ? 'text' : 'muted'}>{league.rules || 'לא הוזנו חוקים לליגה'}</Text>
      </Sheet>

      <Sheet visible={leagues} onClose={() => setLeagues(false)} title="החלפת ליגה">
        {league.all.map((l) => (
          <ListRow key={l.league_id} title={l.league_name} subtitle={l.league_manager ? 'מנהל הליגה' : 'שחקן'} highlight={l.league_id === league.id}
            trailing={l.league_id === league.id ? <Icon name="checkmark-circle" size={22} tone="success" /> : null}
            onPress={() => { setLeagues(false); if (l.league_id !== league.id) switchLeague(l.league_id); }} />
        ))}
        <ListRow title="הצטרף לליגה נוספת" subtitle="יש לך מספר ליגה מהמנהל?" leading={<Icon name="add-circle-outline" size={24} tone="link" />}
          onPress={() => { setLeagues(false); setJoinErr(''); setJoinOpen(true); }} />
      </Sheet>

      <Sheet visible={joinOpen} onClose={() => setJoinOpen(false)} title="הצטרפות לליגה נוספת">
        <Text tone="muted">מספר הליגה מופיע אצל המנהל, במסך "הזמן שחקן חדש". תקבל קבוצה חדשה עם תקציב מלא, והליגות שלך יישארו נפרדות.</Text>
        <Field label="מספר ליגה" value={joinId} onChangeText={(v) => { setJoinId(v.replace(/\D/g, '')); setJoinErr(''); }} error={joinErr} keyboardType="number-pad" icon="trophy-outline" />
        <Button title="הצטרף לליגה" icon="enter-outline" loading={joining} onPress={join} />
      </Sheet>
    </Screen>
  );
}

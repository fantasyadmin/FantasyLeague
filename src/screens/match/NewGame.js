import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, EmptyState, Field, Icon, ListRow, Pressable, Screen, Sheet, Swatches, Text, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useInvalidateGame } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { dayName, isoDate, shortDate } from '../../lib/format';
import { setPickedLocation, usePickedLocation } from '../../lib/pickedLocation';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

const days = () => Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
const slots = () => { const out = []; for (let h = 6; h <= 23; h++) for (const m of [0, 30]) out.push(`${String(h).padStart(2, '0')}:${m === 0 ? '00' : '30'}`); return out; };

function Chooser({ label, value, icon, onPress }) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityLabel={`${label}: ${value || 'לא נבחר'}`}>
      <View style={{ gap: 6 }}>
        <Text variant="label" tone="muted">{label}</Text>
        <View style={[row, { alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Icon name={icon} size={20} tone="muted" />
          <Text style={{ flex: 1 }} tone={value ? 'text' : 'muted'}>{value || 'בחר'}</Text>
          <Icon name="chevron-down" size={18} tone="muted" />
        </View>
      </View>
    </Pressable>
  );
}

export default function NewGame({ navigation }) {
  const { league } = useSession();
  const toast = useToast();
  const invalidate = useInvalidateGame();
  const picked = usePickedLocation();
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [c1, setC1] = useState('blue');
  const [c2, setC2] = useState('red');
  const [sheet, setSheet] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => () => setPickedLocation(null), []);
  useEffect(() => { if (picked) setErrors((x) => ({ ...x, loc: undefined })); }, [picked]);

  if (!league.isManager) {
    return (
      <Screen title="משחק חדש" back={false}>
        <EmptyState icon="lock-closed-outline" title="רק מנהל הליגה קובע משחקים" message="בקשו ממנהל הליגה לקבוע את משחק הצ'כונה הבא. אחרי המשחק תוכלו להזין תוצאות ממסך הבית." />
      </Screen>
    );
  }

  const submit = async () => {
    const e = {};
    if (!date) e.date = 'בחר תאריך';
    if (!time) e.time = 'בחר שעה';
    if (!picked) e.loc = 'בחר מיקום במפה';
    if (c1 === c2) e.colors = 'בחרו שני צבעים שונים לקבוצות';
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      await api.createMatch({ league_id: league.id, match_date: isoDate(date), match_time: `${time}:00`, lat: picked.lat, lng: picked.lng, team_color1: c1, team_color2: c2 });
      await invalidate();
      toast.success(`המשחק נקבע ל${dayName(date)} ${shortDate(date)} בשעה ${time}`);
      setDate(null); setTime(null); setPickedLocation(null);
      navigation.navigate('Home');
    } catch (err) { toast.error(err.message); } finally { setLoading(false); }
  };

  return (
    <Screen title="צור משחק חדש" back={false} keyboard>
      <Card style={{ gap: 16 }}>
        <Chooser label="בחר תאריך" icon="calendar-outline" value={date ? `${dayName(date)}, ${shortDate(date)}` : ''} onPress={() => setSheet('date')} />
        {errors.date ? <Text variant="caption" tone="danger">{errors.date}</Text> : null}
        <Chooser label="בחר שעה" icon="time-outline" value={time} onPress={() => setSheet('time')} />
        {errors.time ? <Text variant="caption" tone="danger">{errors.time}</Text> : null}
        <Chooser label="מיקום" icon="location-outline" value={picked ? `${picked.lat.toFixed(4)}, ${picked.lng.toFixed(4)}` : ''} onPress={() => navigation.navigate('MapPicker', { initial: picked })} />
        {errors.loc ? <Text variant="caption" tone="danger">{errors.loc}</Text> : null}
      </Card>
      <Card style={{ gap: 14 }}>
        <Text variant="label" tone="muted">צבע קבוצה 1</Text>
        <Swatches value={c1} onChange={setC1} label="צבע קבוצה 1" />
        <Text variant="label" tone="muted">צבע קבוצה 2</Text>
        <Swatches value={c2} onChange={setC2} label="צבע קבוצה 2" />
        {errors.colors ? <Text variant="caption" tone="danger">{errors.colors}</Text> : null}
      </Card>
      <Button title="קבע משחק" onPress={submit} loading={loading} />

      <Sheet visible={sheet === 'date'} onClose={() => setSheet(null)} title="בחר תאריך">
        <View style={[row, { flexWrap: 'wrap', gap: 10 }]}>
          {days().map((d) => {
            const on = date && isoDate(d) === isoDate(date);
            return (
              <Pressable key={isoDate(d)} onPress={() => { setDate(d); setErrors((x) => ({ ...x, date: undefined })); setSheet(null); }} accessibilityLabel={`${dayName(d)} ${shortDate(d)}`} style={{ width: '23%' }}>
                <DayChip d={d} on={on} />
              </Pressable>
            );
          })}
        </View>
      </Sheet>
      <Sheet visible={sheet === 'time'} onClose={() => setSheet(null)} title="בחר שעה">
        <View style={[row, { flexWrap: 'wrap', gap: 10 }]}>
          {slots().map((s) => (
            <Pressable key={s} onPress={() => { setTime(s); setErrors((x) => ({ ...x, time: undefined })); setSheet(null); }} accessibilityLabel={s} style={{ width: '23%' }}>
              <TimeChip s={s} on={time === s} />
            </Pressable>
          ))}
        </View>
      </Sheet>
    </Screen>
  );
}

function DayChip({ d, on }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: 10, borderRadius: 14, backgroundColor: on ? colors.primary : colors.surfaceAlt, minHeight: 64, justifyContent: 'center' }}>
      <Text variant="caption" tone={on ? 'onPrimary' : 'muted'}>{dayName(d).replace('יום ', '')}</Text>
      <Text variant="bodyStrong" tone={on ? 'onPrimary' : 'text'}>{shortDate(d)}</Text>
    </View>
  );
}
function TimeChip({ s, on }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 14, backgroundColor: on ? colors.primary : colors.surfaceAlt }}>
      <Text variant="bodyStrong" tone={on ? 'onPrimary' : 'text'} style={{ fontVariant: ['tabular-nums'] }}>{s}</Text>
    </View>
  );
}

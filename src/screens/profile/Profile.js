import React, { useState } from 'react';
import { Platform, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Avatar, Button, Card, Field, PasswordMeter, Pressable, Screen, Sheet, Stat, Text, Icon, useConfirm, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { api } from '../../api/endpoints';
import { uploadPicture } from '../../lib/pictures';
import PositionPicker from '../../components/PositionPicker';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

export default function Profile() {
  const { user, league, team, me, refresh, signOut } = useSession();
  const { colors } = useTheme();
  const toast = useToast();
  const confirm = useConfirm();
  const [uploading, setUploading] = useState(false);
  const [pwd, setPwd] = useState(false);
  const [oldP, setOldP] = useState('');
  const [newP, setNewP] = useState('');
  const [err, setErr] = useState({});
  const [saving, setSaving] = useState(false);
  const [pos, setPos] = useState({ positions: me.positions || [], main: me.main_position || null });
  const [savingPos, setSavingPos] = useState(false);
  const posChanged = (pos.positions || []).join() !== (me.positions || []).join() || (pos.main || null) !== (me.main_position || null);
  const savePositions = async () => {
    setSavingPos(true);
    try { await api.setPositions(pos.positions, pos.main || undefined); await refresh(); toast.success('התפקידים נשמרו'); } catch (e) { toast.error(e.message); } finally { setSavingPos(false); }
  };

  const changePicture = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6, base64: true });
    if (r.canceled) return;
    setUploading(true);
    try {
      const url = await uploadPicture(r.assets[0]);
      await api.editPlayer(user.id, url);
      await refresh();
      toast.success('תמונת הפרופיל עודכנה');
    } catch (e) { console.warn('[upload picture]', e && e.message, e && e.stack); toast.error(`לא הצלחנו להעלות את התמונה (${e && e.message ? e.message : 'שגיאה'})`); } finally { setUploading(false); }
  };

  const savePassword = async () => {
    const e = {};
    if (!oldP) e.old = 'הזן את הסיסמה הנוכחית';
    if (newP.length < 7) e.new = 'הסיסמה החדשה חייבת להכיל לפחות 7 תווים';
    setErr(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try { await api.changePassword(user.id, oldP, newP); toast.success('הסיסמה שונתה'); setPwd(false); setOldP(''); setNewP(''); } catch (x) { if (x.status === 401) setErr({ old: x.message }); else setErr({ new: x.message }); } finally { setSaving(false); }
  };

  const out = async () => { if (await confirm({ title: 'להתנתק?', message: 'תצטרך להזין שוב אימייל וסיסמה.', confirmText: 'התנתק' })) signOut(); };

  const stats = [['נצחונות', me.total_wins], ['שערים', me.total_goals_scored], ['בישולים', me.total_assists], ['שערים שספג', me.total_goals_recieved], ['פנדלים שהוחמצו', me.total_pen_missed], ['משחקים', me.games_played]];

  return (
    <Screen title="פרופיל שחקן">
      <Card style={{ alignItems: 'center', gap: 12 }}>
        <Avatar name={user.nickname} picture={user.picture} size={96} />
        <Text variant="title">{user.nickname}</Text>
        <Button title="שנה תמונת פרופיל" icon="camera-outline" variant="soft" small onPress={changePicture} loading={uploading} />
        <View style={[row, { alignSelf: 'stretch', justifyContent: 'space-around', paddingTop: 8 }]}>
          <Stat label="שם הליגה" value={league.name} />
          <Stat label="ניקוד קבוצת פנטזי" value={team.points} tone="primary" />
        </View>
      </Card>
      <Card style={{ gap: 12 }}>
        <Text variant="heading">ביצועים אישיים</Text>
        <View style={[row, { flexWrap: 'wrap', gap: 10 }]}>
          <View style={{ width: '100%', backgroundColor: colors.surfaceAlt, borderRadius: 14, paddingVertical: 12 }}><Stat label="ציון שחקן" value={user.price} tone="primary" /></View>
          {stats.map(([l, v]) => (
            <View key={l} style={{ width: '31%', flexGrow: 1, backgroundColor: colors.surfaceAlt, borderRadius: 14, paddingVertical: 12 }}><Stat label={l} value={v ?? 0} /></View>
          ))}
        </View>
      </Card>
      <Card style={{ gap: 12 }}>
        <Text variant="heading">איפה אני אוהב לשחק</Text>
        <Text variant="caption" tone="muted">המנהל והחברים רואים את זה כשהם מחלקים קבוצות ובוחרים שוער.</Text>
        <PositionPicker positions={pos.positions} main={pos.main} onChange={setPos} />
        {posChanged ? <Button title="שמור תפקידים" icon="save-outline" onPress={savePositions} loading={savingPos} /> : null}
      </Card>
      <Button title="שינוי סיסמה" icon="key-outline" variant="soft" onPress={() => setPwd(true)} />
      <Button title="התנתק" icon="log-out-outline" variant="dangerGhost" onPress={out} />

      <Sheet visible={pwd} onClose={() => setPwd(false)} title="שינוי סיסמה">
        <Field label="סיסמה נוכחית" value={oldP} onChangeText={setOldP} secure error={err.old} />
        <Field label="סיסמה חדשה" value={newP} onChangeText={setNewP} secure error={err.new} />
        <PasswordMeter password={newP} />
        <Button title="שמור סיסמה" onPress={savePassword} loading={saving} />
      </Sheet>
    </Screen>
  );
}

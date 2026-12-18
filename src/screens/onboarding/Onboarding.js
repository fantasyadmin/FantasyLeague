import React, { useRef, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Avatar, Button, Icon, Pressable, Text, useToast } from '../../ui';
import PositionPicker, { PositionTags } from '../../components/PositionPicker';
import { useSession } from '../../state/session';
import { api } from '../../api/endpoints';
import { uploadPicture } from '../../lib/pictures';
import { useTheme } from '../../theme/ThemeProvider';
import { row } from '../../theme/rtl';

const TOUR = [
  { icon: 'people', title: 'בונים קבוצת פנטזי', text: 'קונים 4 חברים מהליגה עם תקציב של 100. כל שער, בישול וניצחון שלהם במשחקים האמיתיים מכניסים לך נקודות.' },
  { icon: 'trophy', title: 'מטפסים בטבלה', text: 'הטבלה מתעדכנת אחרי כל משחק שהמנהל מאשר. שלושת הראשונים עולים לפודיום.' },
  { icon: 'football', title: 'משחק בכל שבוע', text: 'מאשרים הגעה, רואים באיזו קבוצה אתם, ובזמן המשחק מי שמתעד מעדכן שערים ובישולים בזמן אמת.' },
];

function Dots({ step }) {
  const { colors } = useTheme();
  return (
    <View style={[row, { gap: 8, alignItems: 'center' }]} accessibilityLabel={`שלב ${step + 1} מתוך 3`}>
      {[0, 1, 2].map((i) => (
        <View key={i} style={{ width: i === step ? 28 : 10, height: 10, borderRadius: 5, backgroundColor: i <= step ? colors.gold : 'rgba(255,255,255,0.25)' }} />
      ))}
    </View>
  );
}

/** First run: photo, favourite positions, a short tour. Every step can be skipped and is saved on the server. */
export default function Onboarding({ navigation }) {
  const { user, me, refresh } = useSession();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const toast = useToast();
  const [step, setStep] = useState(Math.min(2, me.onboarding_step || 0));
  const [uploading, setUploading] = useState(false);
  const [pos, setPos] = useState({ positions: me.positions || [], main: me.main_position || null });
  const [saving, setSaving] = useState(false);
  const [tour, setTour] = useState(0);
  const tourRef = useRef(null);
  const cardW = Math.min(width - 48, 420);

  const go = (n) => { setStep(n); api.setOnboarding({ step: n }).catch(() => {}); };

  const pick = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6, base64: true });
    if (r.canceled) return;
    setUploading(true);
    try {
      const url = await uploadPicture(r.assets[0]);
      await api.editPlayer(user.id, url);
      await refresh();
      toast.success('התמונה נשמרה');
    } catch (e) { console.warn('[upload picture]', e && e.message); toast.error(`לא הצלחנו להעלות את התמונה (${e && e.message ? e.message : 'שגיאה'})`); } finally { setUploading(false); }
  };

  const savePositions = async () => {
    setSaving(true);
    try {
      await api.setPositions(pos.positions, pos.main || undefined);
      await refresh();
      go(2);
    } catch (e) { toast.error(e.message); } finally { setSaving(false); }
  };

  const finish = async () => {
    setSaving(true);
    try { await api.setOnboarding({ done: true }); await refresh(); } catch (e) { /* the tour must never trap the player */ } finally { setSaving(false); }
    navigation.replace('Tabs');
  };

  const skipAll = () => finish();

  return (
    <View style={{ flex: 1, backgroundColor: colors.header }}>
      <View style={[row, { alignItems: 'center', justifyContent: 'space-between', paddingTop: insets.top + 12, paddingHorizontal: 20, minHeight: 64 }]}>
        <Dots step={step} />
        <Pressable onPress={skipAll} accessibilityLabel="דלג על ההיכרות" hitSlop={6}
          style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Text variant="label" tone="onHeaderMuted">דלג</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 24, gap: 20, alignItems: 'center' }} keyboardShouldPersistTaps="handled">
        {step === 0 ? (
          <Animated.View key="s0" entering={FadeInDown.duration(380)} style={{ width: '100%', maxWidth: 420, gap: 20, alignItems: 'center' }}>
            <Text variant="display" tone="onHeader" center>ברוך הבא, {user.nickname}</Text>
            <Text tone="onHeaderMuted" center>נתחיל בתמונה. כך החברים יזהו אותך בטבלה, בקבוצות ובמשחק.</Text>
            <View style={{ padding: 6, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.12)' }}>
              <Avatar name={user.nickname} picture={user.picture} size={150} ring={colors.gold} />
            </View>
            <Button title={user.picture ? 'החלף תמונה' : 'בחר תמונה מהגלריה'} icon="camera-outline" variant="soft" loading={uploading} onPress={pick} style={{ alignSelf: 'stretch' }} />
            <View style={{ alignSelf: 'stretch', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 18, padding: 14 }}>
              <Text variant="caption" tone="onHeaderMuted">כך תופיע בליגה</Text>
              <View style={[row, { alignItems: 'center', gap: 12, marginTop: 8 }]}>
                <Avatar name={user.nickname} picture={user.picture} size={44} />
                <Text variant="bodyStrong" tone="onHeader" style={{ flex: 1 }}>{user.nickname}</Text>
                <Icon name="trophy-outline" size={20} color={colors.gold} />
              </View>
            </View>
          </Animated.View>
        ) : null}

        {step === 1 ? (
          <Animated.View key="s1" entering={FadeInDown.duration(380)} style={{ width: '100%', maxWidth: 420, gap: 18 }}>
            <Text variant="display" tone="onHeader" center>איפה אתה אוהב לשחק?</Text>
            <Text tone="onHeaderMuted" center>בחר עד 3 תפקידים. נשתמש בזה כדי לחלק קבוצות הוגנות ולבחור שוער.</Text>
            <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 16, gap: 14 }}>
              <PositionPicker positions={pos.positions} main={pos.main} onChange={setPos} />
            </View>
            {pos.positions.length ? (
              <View style={{ alignItems: 'center', gap: 6 }}>
                <Text variant="caption" tone="onHeaderMuted">כך יראו אותך החברים</Text>
                <PositionTags positions={pos.positions} main={pos.main} />
              </View>
            ) : null}
          </Animated.View>
        ) : null}

        {step === 2 ? (
          <Animated.View key="s2" entering={FadeInDown.duration(380)} style={{ width: '100%', gap: 18, alignItems: 'center' }}>
            <Text variant="display" tone="onHeader" center>ככה זה עובד</Text>
            <ScrollView ref={tourRef} horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={{ width: cardW }}
              onMomentumScrollEnd={(e) => setTour(Math.round(e.nativeEvent.contentOffset.x / cardW))}>
              {TOUR.map((t) => (
                <View key={t.title} style={{ width: cardW }}>
                  <View style={{ backgroundColor: colors.surface, borderRadius: 24, padding: 24, gap: 14, alignItems: 'center', minHeight: 250, justifyContent: 'center' }}>
                    <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={t.icon} size={42} tone="primary" />
                    </View>
                    <Text variant="heading" center>{t.title}</Text>
                    <Text tone="muted" center>{t.text}</Text>
                  </View>
                </View>
              ))}
            </ScrollView>
            <View style={[row, { gap: 8 }]}>
              {TOUR.map((t, i) => <View key={t.title} style={{ width: i === tour ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === tour ? colors.gold : 'rgba(255,255,255,0.3)' }} />)}
            </View>
            <Text variant="caption" tone="onHeaderMuted" center>החלק כדי לראות עוד. תמיד אפשר לשנות תמונה ותפקידים מהפרופיל.</Text>
          </Animated.View>
        ) : null}
      </ScrollView>

      <View style={[row, { gap: 12, padding: 20, paddingBottom: insets.bottom + 16 }]}>
        {step > 0 ? <Button title="חזרה" variant="soft" onPress={() => go(step - 1)} style={{ flex: 1 }} /> : null}
        {step === 0 ? <Button title={user.picture ? 'המשך' : 'דלג בינתיים'} onPress={() => go(1)} style={{ flex: 2 }} variant={user.picture ? 'primary' : 'soft'} /> : null}
        {step === 1 ? <Button title={pos.positions.length ? 'שמור והמשך' : 'דלג בינתיים'} loading={saving} onPress={pos.positions.length ? savePositions : () => go(2)} style={{ flex: 2 }} variant={pos.positions.length ? 'primary' : 'soft'} /> : null}
        {step === 2 ? <Button title="בוא נתחיל" icon="football" loading={saving} onPress={finish} style={{ flex: 2 }} /> : null}
      </View>
    </View>
  );
}

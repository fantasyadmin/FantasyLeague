import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, ListRow, Screen, Sheet, Text, Icon, useConfirm, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { useInvalidateGame } from '../../hooks/data';
import { api } from '../../api/endpoints';
import { SUPPORT_EMAIL } from '../../config';

const HELP = [
  'בתור מנהל ליגה אתה יכול לאשר או לדחות את התוצאות שהשחקנים האחרים ממלאים.',
  'שחקן שלא מילא את תוצאות המשחק שלו עד לתחילת יום הטורניר הבא - יאבד את ההזדמנות להזין את התוצאות.',
  'כשמנהל הליגה דוחה את התוצאות שהוגשו לשחקן - על השחקן להזין את התוצאות בשנית.',
  'מנהל הליגה יכול לאפס את תוצאות כל השחקנים בליגה בכל תקופה שיקצה - פעולה זו אינה ניתנת לשחזור וכלל השחקנים מתחילים מ-0',
  'ניתן לקשר לאפליקציית הפנטזי קבוצת whatsapp וכל מי שחבר בליגה יוכל להצטרף לקבוצה.',
  `לבעיות, שאלות ושיתופי פעולה צרו קשר: ${SUPPORT_EMAIL}`,
];

export default function EditLeague({ navigation }) {
  const { league } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const invalidate = useInvalidateGame();
  const [help, setHelp] = useState(false);
  const [busy, setBusy] = useState(false);

  const reset = async () => {
    const ok = await confirm({
      title: 'שים לב!',
      message: 'האם אתה בטוח שברצונך לאפס את נתוני הליגה?\nלחיצה על כפתור האישור תמחק את הנתונים הבאים:\nכל המשחקים שהתקיימו, ציוני כל השחקנים, ואת כל קבוצות הפנטזי.\nלא ניתן לשחזר.',
      confirmText: 'אפס את הליגה', danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try { await api.resetLeague(league.id); await invalidate(); toast.success('תוצאות הליגה אופסו'); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <Screen title="הגדרות ליגה" subtitle={league.name}>
      <View style={{ gap: 10 }}>
        <ListRow title="הוסף / שנה כתובת צ'אט" subtitle="קישור לקבוצת הוואטסאפ" leading={<Icon name="chatbubbles-outline" size={24} tone="primary" />} chevron onPress={() => navigation.navigate('EditLeagueDetails')} />
        <ListRow title="הפוך שחקן למנהל ליגה" leading={<Icon name="ribbon-outline" size={24} tone="primary" />} chevron onPress={() => navigation.navigate('NominateManager')} />
        <ListRow title="הסרת שחקן מהליגה" leading={<Icon name="person-remove-outline" size={24} tone="primary" />} chevron onPress={() => navigation.navigate('ManagePlayers')} />
        <ListRow title="הסבר על ניהול ליגה" leading={<Icon name="help-circle-outline" size={24} tone="primary" />} chevron onPress={() => setHelp(true)} />
      </View>
      <Card style={{ gap: 10, borderColor: '#B42318' }}>
        <Text variant="heading" tone="danger">אזור מסוכן</Text>
        <Text tone="muted">איפוס מוחק את כל המשחקים, הציונים וקבוצות הפנטזי של הליגה. כל השחקנים מתחילים מחדש.</Text>
        <Button title="איפוס תוצאות הליגה" variant="danger" onPress={reset} loading={busy} />
      </Card>
      <Sheet visible={help} onClose={() => setHelp(false)} title="איך מנהלים ליגה?">
        {HELP.map((t) => <Text key={t}>{t}</Text>)}
        <Button title="הבנתי" onPress={() => setHelp(false)} />
      </Sheet>
    </Screen>
  );
}

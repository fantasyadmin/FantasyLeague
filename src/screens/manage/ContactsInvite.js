import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, Share, View } from 'react-native';
import * as Contacts from 'expo-contacts';
import * as SMS from 'expo-sms';
import { Avatar, Button, EmptyState, Field, ListRow, Screen, SkeletonList, Icon, useToast } from '../../ui';
import { useSession } from '../../state/session';
import { INVITE_LANDING } from '../../config';

export default function ContactsInvite() {
  const { league } = useSession();
  const toast = useToast();
  const [state, setState] = useState('loading'); // loading | denied | ready | unsupported
  const [list, setList] = useState([]);
  const [query, setQuery] = useState('');

  const text = `אתה לא מאמין איזו אפליקציה! הצטרף לליגת הפנטזי עם כל החברים פשוט הירשם לליגה מספר ${league.id} להורדת האפליקציה היכנס: ${INVITE_LANDING}`;

  useEffect(() => {
    (async () => {
      if (Platform.OS === 'web') { setState('unsupported'); return; }
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') { setState('denied'); return; }
      const { data } = await Contacts.getContactsAsync({ fields: [Contacts.Fields.PhoneNumbers] });
      setList(data.filter((c) => c.name && c.phoneNumbers && c.phoneNumbers.length).sort((a, b) => a.name.localeCompare(b.name, 'he')));
      setState('ready');
    })().catch(() => setState('denied'));
  }, []);

  const shown = useMemo(() => list.filter((c) => c.name.includes(query)), [list, query]);

  const invite = async (c) => {
    const number = c.phoneNumbers[0].number;
    if (await SMS.isAvailableAsync()) { SMS.sendSMSAsync([number], text).catch(() => toast.error('לא ניתן לשלוח הודעה')); }
    else Linking.openURL(`sms:${number}?body=${encodeURIComponent(text)}`).catch(() => toast.error('לא ניתן לשלוח הודעה'));
  };
  const share = () => Share.share({ message: text }).catch(() => {});

  return (
    <Screen title="אנשי קשר להזמנה" subtitle={`ליגה מספר ${league.id}`}>
      <Button title="שתף הזמנה באפליקציה אחרת" icon="share-social-outline" variant="soft" onPress={share} />
      {state === 'loading' ? <SkeletonList rows={6} height={56} /> : state === 'ready' ? (
        <>
          <Field placeholder="חיפוש איש קשר" icon="search-outline" value={query} onChangeText={setQuery} />
          <View style={{ gap: 8 }}>
            {shown.map((c) => (
              <ListRow key={c.id} title={c.name} subtitle={c.phoneNumbers[0].number} leading={<Avatar name={c.name} size={40} />} trailing={<Icon name="paper-plane-outline" size={22} tone="primary" />} onPress={() => invite(c)} accessibilityLabel={`הזמן את ${c.name}`} />
            ))}
          </View>
        </>
      ) : state === 'denied' ? (
        <EmptyState icon="people-outline" title="אין גישה לאנשי הקשר" message="אפשר לאפשר גישה בהגדרות המכשיר, או לשתף את ההזמנה בכפתור למעלה." actionLabel="פתח הגדרות" onAction={() => Linking.openSettings()} />
      ) : (
        <EmptyState icon="phone-portrait-outline" title="הזמנת חברים זמינה באפליקציה" message="בדפדפן אפשר לשתף את קישור ההזמנה בכפתור למעלה." />
      )}
    </Screen>
  );
}

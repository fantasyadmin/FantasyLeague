import React from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, Logo, Pitch, Text } from '../../ui';
import { useTheme } from '../../theme/ThemeProvider';

export default function Welcome({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.header, paddingTop: insets.top, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, justifyContent: 'space-between' }}>
      <Pitch width={520} height={300} style={{ position: 'absolute', top: '22%', alignSelf: 'center' }} opacity={0.07} />
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View entering={FadeIn.duration(500)}>
          <Logo size={240} />
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(150).duration(420)} style={{ alignItems: 'center', gap: 6, marginTop: 12, maxWidth: 320 }}>
          <Text variant="title" tone="onHeader" center>משחק השכונה, בליגה אמיתית</Text>
          <Text tone="onHeaderMuted" center>בונים נבחרת מהחברים, קובעים משחק ומטפסים בטבלה.</Text>
        </Animated.View>
      </View>
      <Animated.View entering={FadeInDown.delay(250).duration(380)} style={{ gap: 12, width: '100%', maxWidth: 420, alignSelf: 'center' }}>
        <Button title="משתמש חדש" onPress={() => navigation.navigate('SignUp')} />
        <Button title="משתמש קיים" variant="soft" onPress={() => navigation.navigate('SignIn')} />
      </Animated.View>
    </View>
  );
}

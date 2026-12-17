import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../theme/ThemeProvider';
import { useSession } from '../state/session';
import { Logo, EmptyState, Button } from '../ui';
import { AuthStack } from './AuthStack';
import { AppStack } from './AppStack';
import { navigationRef } from './ref';

const Root = createNativeStackNavigator();

function Splash() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.header, alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <Logo size={160} />
      <ActivityIndicator color="#FFFFFF" />
    </View>
  );
}

function Offline() {
  const { error, refresh, signOut } = useSession();
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg, justifyContent: 'center', gap: 12, padding: 24 }}>
      <EmptyState icon="cloud-offline-outline" title="אין חיבור לשרת" message={error && error.message} actionLabel="נסה שוב" onAction={refresh} />
      <Button title="התחבר עם משתמש אחר" variant="ghost" onPress={signOut} />
    </View>
  );
}

/** One navigation container for the whole app (the old app nested several independent containers). */
export function RootNavigator() {
  const { colors, isDark } = useTheme();
  const { status } = useSession();
  const base = isDark ? DarkTheme : DefaultTheme;
  const theme = { ...base, colors: { ...base.colors, background: colors.bg, card: colors.surface, text: colors.text, border: colors.border, primary: colors.link } };

  return (
    <NavigationContainer ref={navigationRef} theme={theme}>
      {status === 'loading' ? <Splash /> : status === 'error' ? <Offline /> : (
        <Root.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
          {status === 'in' ? <Root.Screen name="App" component={AppStack} /> : <Root.Screen name="Auth" component={AuthStack} />}
        </Root.Navigator>
      )}
    </NavigationContainer>
  );
}

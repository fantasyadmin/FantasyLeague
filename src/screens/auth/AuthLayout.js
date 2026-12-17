import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Logo, Pitch, Text, Icon, Pressable } from '../../ui';
import { useTheme } from '../../theme/ThemeProvider';

/** Shared frame of the sign-in / sign-up screens: navy header with the shield, form on a rounded sheet. */
export default function AuthLayout({ title, children, back = true, compact }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.header }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingTop: insets.top + 8, paddingBottom: compact ? 20 : 32, alignItems: 'center', overflow: 'hidden' }}>
          <Pitch width={460} height={200} style={{ position: 'absolute', top: 0 }} opacity={0.08} />
          {back && navigation.canGoBack() ? (
            <Pressable onPress={() => navigation.goBack()} accessibilityLabel="חזרה" haptic={false} style={{ position: 'absolute', top: insets.top + 8, right: 16, zIndex: 2 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="chevron-forward" size={24} color="#FFFFFF" />
              </View>
            </Pressable>
          ) : null}
          <Logo size={compact ? 96 : 140} />
        </View>
        <View style={{ flex: 1, backgroundColor: colors.bg, borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 24, paddingBottom: insets.bottom + 24, gap: 16 }}>
          <View style={{ width: '100%', maxWidth: 480, alignSelf: 'center', gap: 16 }}>
            <Text variant="title" accessibilityRole="header">{title}</Text>
            {children}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

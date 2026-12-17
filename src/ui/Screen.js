import React from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Text } from './Text';
import { Icon } from './Icon';
import { Pitch } from './Pitch';
import { Pressable } from './Pressable';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/**
 * Standard screen: navy header with the pitch texture (title, optional back button and right-side action),
 * then the content on the themed background. `scroll` wraps the content in a ScrollView with pull-to-refresh.
 */
export function Screen({ title, subtitle, back, right, children, scroll = true, onRefresh, refreshing, contentStyle, padBottom = 24, keyboard }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const showBack = back ?? (navigation.canGoBack && navigation.canGoBack());

  const header = title ? (
    <View style={{ backgroundColor: colors.header, paddingTop: insets.top + 8, paddingBottom: 18, paddingHorizontal: 16, overflow: 'hidden' }}>
      <Pitch width={420} height={150} style={{ position: 'absolute', top: 0, right: -30 }} />
      <View style={[row, { alignItems: 'center', gap: 12, minHeight: 44 }]}>
        {showBack ? (
          <Pressable onPress={() => navigation.goBack()} accessibilityLabel="חזרה" hitSlop={8} haptic={false}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.12)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="chevron-forward" size={24} color={colors.onHeader} />
            </View>
          </Pressable>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text variant="title" tone="onHeader" accessibilityRole="header" numberOfLines={1}>{title}</Text>
          {subtitle ? <Text variant="caption" tone="onHeaderMuted" numberOfLines={1}>{subtitle}</Text> : null}
        </View>
        {right}
      </View>
    </View>
  ) : null;

  const body = scroll ? (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={[{ padding: 16, paddingBottom: padBottom + 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }, contentStyle]}
      keyboardShouldPersistTaps="handled"
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.link} /> : undefined}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1, padding: 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' }, contentStyle]}>{children}</View>
  );

  const content = keyboard ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{body}</KeyboardAvoidingView>
  ) : body;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar barStyle="light-content" />
      {header}
      {content}
    </View>
  );
}

import React from 'react';
import { Modal, Pressable as RNPressable, View, ScrollView, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from './Text';
import { Icon } from './Icon';
import { Pressable } from './Pressable';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

/** Bottom sheet (used for details, confirmations and pickers). Tap the scrim or the close button to dismiss. */
export function Sheet({ visible, onClose, title, children, scroll = true }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const Body = scroll ? ScrollView : View;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <RNPressable style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.scrim }} onPress={onClose} accessibilityLabel="סגור" />
        <View style={{ maxHeight: height * 0.88, backgroundColor: colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: insets.bottom + 16, width: '100%', maxWidth: 640, alignSelf: 'center' }}>
          <View style={{ alignItems: 'center', paddingTop: 10 }}>
            <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border }} />
          </View>
          <View style={[row, { alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 }]}>
            <Text variant="heading" style={{ flexShrink: 1 }}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="סגור" haptic={false}>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="close" size={20} />
              </View>
            </Pressable>
          </View>
          <Body style={scroll ? { flexGrow: 0 } : undefined} contentContainerStyle={scroll ? { paddingHorizontal: 20, paddingBottom: 8, gap: 12 } : undefined}>
            {scroll ? children : <View style={{ paddingHorizontal: 20, gap: 12 }}>{children}</View>}
          </Body>
        </View>
      </View>
    </Modal>
  );
}

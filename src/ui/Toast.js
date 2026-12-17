import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Text } from './Text';
import { Icon } from './Icon';
import { useTheme } from '../theme/ThemeProvider';
import { row } from '../theme/rtl';

const ToastContext = createContext(null);

/** Brief, non-blocking feedback (replaces alert()). Auto-dismisses after 3.5s and never steals focus. */
export function ToastProvider({ children }) {
  const { colors, shadow } = useTheme();
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = useCallback((message, kind = 'info') => {
    clearTimeout(timer.current);
    setToast({ message, kind, id: Date.now() });
    if (kind === 'error') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
    if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const api = React.useMemo(() => ({
    show,
    success: (m) => show(m, 'success'),
    error: (m) => show(m, 'error'),
  }), [show]);

  const icon = toast && { success: 'checkmark-circle', error: 'alert-circle', info: 'information-circle' }[toast.kind];
  const bg = toast && { success: colors.success, error: colors.danger, info: colors.primary }[toast.kind];

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 8, left: 16, right: 16, alignItems: 'center', zIndex: 1000 }}>
          <Animated.View
            key={toast.id}
            entering={FadeInUp.duration(200)}
            exiting={FadeOutUp.duration(140)}
            accessibilityLiveRegion="polite"
            style={[row, shadow.raised, { alignItems: 'center', gap: 10, backgroundColor: bg, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 16, maxWidth: 520 }]}
          >
            <Icon name={icon} size={22} color={colors.mode === 'dark' && toast.kind === 'info' ? colors.onPrimary : '#FFFFFF'} />
            <Text variant="label" tone={colors.mode === 'dark' && toast.kind === 'info' ? colors.onPrimary : '#FFFFFF'} style={{ flexShrink: 1 }}>{toast.message}</Text>
          </Animated.View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
